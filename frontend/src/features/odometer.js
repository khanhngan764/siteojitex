import { $, $$ } from '../lib/dom.js';
import { REDUCE_MOTION } from '../lib/motion.js';

/**
 * Count-up statistics — odometer wheels.
 *
 * - each digit column is sized to its final digit so the layout (and the "+"
 *   suffix) never shifts while counting
 * - wheels spin through 0-9, blur with speed, then settle on the exact value
 * - reduced motion / fallback: plain final numbers, no animation
 * - replays when the hero is re-focused from the menu or back-to-top
 *   (`animate()` is called by the focus-in choreography)
 */
const COUNTER_MS = 1900;
const COUNTER_STAGGER = 95;

export function initOdometer() {
  const doc = document;
  const counterEls = $$('[data-count]');
  const counters = counterEls.map((el) => ({
    el,
    target: parseInt(el.getAttribute('data-count'), 10) || 0,
    wheels: null
  }));
  const statsBlock = $('.stats');
  let counterRaf = 0;
  let counterObserver = null;
  let counterInitTimer = 0;

  /* Measure each digit's advance in the live style of the number (proportional
     font, so every column gets the width of its final digit). */
  function measureDigits(host) {
    const probe = doc.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;pointer-events:none;';
    host.appendChild(probe);
    const widths = [];
    for (let d = 0; d < 10; d++) {
      probe.textContent = String(d);
      widths.push(probe.getBoundingClientRect().width);
    }
    host.removeChild(probe);
    return widths;
  }

  function buildOdometer(item) {
    const str = String(item.target);
    const el = item.el;
    const digits = str.split('').map((ch) => parseInt(ch, 10));
    const widths = measureDigits(el.parentElement);
    const clipW = Math.ceil(Math.max(...widths) + 6);
    el.textContent = '';
    el.classList.add('is-odometer');
    el.setAttribute('aria-label', str);
    const wheels = [];
    const frag = doc.createDocumentFragment();
    digits.forEach((digit, index) => {
      const col = doc.createElement('span');
      col.className = 'odo__col';
      col.setAttribute('aria-hidden', 'true');
      col.style.width = widths[digit].toFixed(3) + 'px';
      const clip = doc.createElement('span');
      clip.className = 'odo__clip';
      clip.style.width = clipW + 'px';
      clip.style.marginLeft = (-clipW / 2).toFixed(2) + 'px';
      const wheel = doc.createElement('span');
      wheel.className = 'odo__wheel';
      for (let d = 0; d <= 10; d++) {
        const cell = doc.createElement('span');
        cell.className = 'odo__digit';
        cell.textContent = String(d % 10);
        wheel.appendChild(cell);
      }
      clip.appendChild(wheel);
      col.appendChild(clip);
      frag.appendChild(col);
      /* Lower places spin extra full turns, like a mechanical odometer. */
      const extra = index + (digits.length === 1 ? 1 : 0);
      wheels.push({ wheel, travel: digit + extra * 10, last: null });
    });
    el.appendChild(frag);
    item.wheels = wheels;
  }

  function restoreCounters() {
    if (counterRaf) {
      window.cancelAnimationFrame(counterRaf);
      counterRaf = 0;
    }
    counters.forEach((item) => {
      item.el.classList.remove('is-odometer');
      item.el.removeAttribute('aria-label');
      item.el.textContent = String(item.target);
      item.wheels = null;
    });
  }

  function animateCounters() {
    if (counterInitTimer) {
      window.clearTimeout(counterInitTimer);
      counterInitTimer = 0;
    }
    if (counterObserver) {
      counterObserver.disconnect();
      counterObserver = null;
    }
    if (REDUCE_MOTION || !counters.length) {
      restoreCounters();
      return;
    }
    if (counterRaf) {
      window.cancelAnimationFrame(counterRaf);
      counterRaf = 0;
    }
    /* Rebuild so a replay starts from zero with fresh font metrics. */
    counters.forEach((item) => buildOdometer(item));
    let startTime = null;
    function frame(now) {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      let allDone = true;
      counters.forEach((item, index) => {
        const local = elapsed - index * COUNTER_STAGGER;
        const t = local <= 0 ? 0 : Math.min(1, local / COUNTER_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        item.wheels.forEach((w) => {
          const pos = eased * w.travel;
          const offset = pos % 10;
          w.wheel.style.transform = 'translate3d(0,' + (-offset).toFixed(4) + 'em,0)';
          if (w.last === null) w.last = pos;
          const speed = pos - w.last;
          w.last = pos;
          const blur = speed * 4.6;
          w.wheel.style.filter = blur > 0.75 ? 'blur(' + Math.min(3, blur).toFixed(2) + 'px)' : 'none';
        });
        if (t < 1) allDone = false;
      });
      if (allDone) {
        counterRaf = 0;
        restoreCounters();
      } else {
        counterRaf = window.requestAnimationFrame(frame);
      }
    }
    counterRaf = window.requestAnimationFrame(frame);
  }

  /* If the webfont finishes loading before the wheels start, re-measure the
     columns so the "+" suffix never shifts when the spin begins. */
  function refreshOdometerMetrics() {
    if (REDUCE_MOTION || counterRaf) return;
    if (!counters.length || !counters[0].wheels) return;
    counters.forEach((item) => buildOdometer(item));
  }

  if (counters.length) {
    if (REDUCE_MOTION || !('IntersectionObserver' in window) || !statsBlock) {
      restoreCounters();
    } else {
      counters.forEach((item) => buildOdometer(item));
      counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          counterObserver = null;
          /* Let the stats card finish fading in before the wheels start. */
          counterInitTimer = window.setTimeout(() => {
            counterInitTimer = 0;
            animateCounters();
          }, 160);
        });
      }, { threshold: 0.3 });
      counterObserver.observe(statsBlock);
      if (doc.fonts && doc.fonts.ready && typeof doc.fonts.ready.then === 'function') {
        doc.fonts.ready.then(refreshOdometerMetrics);
      }
    }
  }

  return {
    animate: animateCounters,
    refresh: refreshOdometerMetrics,
    restore: restoreCounters,
    dispose() {
      if (counterInitTimer) window.clearTimeout(counterInitTimer);
      if (counterObserver) counterObserver.disconnect();
      if (counterRaf) window.cancelAnimationFrame(counterRaf);
    }
  };
}
