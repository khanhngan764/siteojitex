import { $, $$ } from '../lib/dom.js';
import { REDUCE_MOTION, motionBehavior } from '../lib/motion.js';

/**
 * "Giới thiệu" photo-deck carousel (5 real Ojitex photos).
 *
 * - Autoplay every 5.2s with a progress fill in the active tab.
 * - Pauses on hover / keyboard focus / drag / off-screen / hidden tab and
 *   resumes where it left off; an explicit play click wins over hover/focus.
 * - Prev / next / play-pause controls, five tab buttons, keyboard
 *   (← → Home End Space), mouse + touch swipe, polite slide announcer.
 * - Each change slides the incoming photo in from the travel direction with
 *   a slight rotation + focus pull while the previous photo recedes; the
 *   caption lines follow with a short stagger (CSS, see about.css).
 * - Reduced motion: starts paused, no transition classes, instant changes.
 */
const ABOUT_INTERVAL = 5200;
const LEAVE_MS = 1180;

export function initAboutCarousel() {
  const doc = document;
  const isEn = () => document.documentElement.lang === 'en';
  const carousel = $('#aboutCarousel');
  if (!carousel) return { dispose() {} };

  const stage = $('#aboutStage', carousel);
  const slides = $$('.about-slide', carousel);
  const tabs = $$('.about-tab', carousel);
  const tabBar = $('#aboutTabs', carousel);
  const prevBtn = $('#aboutPrev', carousel);
  const nextBtn = $('#aboutNext', carousel);
  const toggleBtn = $('#aboutToggle', carousel);
  const currentEl = $('#aboutCurrent', carousel);
  const announcer = $('#aboutAnnouncer', carousel);
  const total = slides.length;
  if (!stage || total < 2) return { dispose() {} };

  let index = 0;
  /* wantPlay is the visitor's intent; the remaining flags pause playback
     temporarily (hover, keyboard focus, off-screen, hidden tab, drag). */
  let wantPlay = !REDUCE_MOTION;
  let hoverPaused = false;
  let focusPaused = false;
  let inView = !('IntersectionObserver' in window);
  let dragging = false;
  let armedInFocus = false;
  let progress = 0;
  let rafId = null;
  let lastTs = 0;
  let leaveTimer = 0;

  let supportsFocusVisible = true;
  try { doc.createElement('div').matches(':focus-visible'); } catch { supportsFocusVisible = false; }

  const controller = new AbortController();
  const { signal } = controller;
  let observer = null;

  const pad2 = (n) => (n < 10 ? '0' : '') + n;

  function isRunning() {
    return wantPlay && !hoverPaused && !focusPaused && inView && !doc.hidden;
  }

  function slideTitle(i) {
    const heading = slides[i] ? $('h3', slides[i]) : null;
    return heading ? heading.textContent.trim() : '';
  }

  function keepTabVisible() {
    const active = tabs[index];
    if (!active || !tabBar) return;
    if (tabBar.scrollWidth <= tabBar.clientWidth + 2) return;
    let left = active.offsetLeft - (tabBar.clientWidth - active.offsetWidth) / 2;
    left = Math.max(0, Math.min(left, tabBar.scrollWidth - tabBar.clientWidth));
    if (typeof tabBar.scrollTo === 'function') tabBar.scrollTo({ left, behavior: motionBehavior() });
    else tabBar.scrollLeft = left;
  }

  function paintProgress() {
    const bar = tabs[index] ? $('.about-tab__bar i', tabs[index]) : null;
    if (bar) bar.style.transform = 'scaleX(' + (Math.round(progress * 1000) / 1000) + ')';
  }

  function clearLeaving() {
    if (leaveTimer) {
      window.clearTimeout(leaveTimer);
      leaveTimer = 0;
    }
    slides.forEach((slide) => slide.classList.remove('is-leaving'));
  }

  function goTo(next, options = {}) {
    const { silent = false, initial = false, direction = null } = options;
    const target = ((next % total) + total) % total;
    const previous = index;
    const changed = target !== previous;
    /* Autoplay passes `silent` only to keep screen readers quiet: the outgoing
       photo still recedes with the same choreography as manual navigation. */
    const animate = changed && !initial && !REDUCE_MOTION;

    clearLeaving();

    /* Give the stage its travel direction before re-ordering classes, then
       flush the style so the incoming slide starts from the correct side. */
    stage.classList.remove('is-next', 'is-prev');
    if (changed && !initial) {
      const forward = direction != null
        ? direction > 0
        : (target > previous || (previous === total - 1 && target === 0));
      if (!REDUCE_MOTION) {
        stage.classList.add(forward ? 'is-next' : 'is-prev');
        void stage.offsetWidth;
      }
    }

    index = target;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      slide.style.transform = '';
    });

    if (animate && slides[previous]) {
      slides[previous].classList.add('is-leaving');
      leaveTimer = window.setTimeout(() => {
        leaveTimer = 0;
        slides.forEach((slide) => slide.classList.remove('is-leaving'));
      }, LEAVE_MS);
    }

    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      if (active) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
      const bar = $('.about-tab__bar i', tab);
      if (bar) bar.style.transform = 'scaleX(0)';
    });

    if (currentEl) currentEl.textContent = pad2(index + 1);
    progress = 0;
    paintProgress();
    keepTabVisible();

    if (changed && !silent && !initial && announcer) {
      announcer.textContent = 'Ảnh ' + (index + 1) + ' trên ' + total + ': ' + slideTitle(index);
    }
  }

  function tick(ts) {
    rafId = null;
    if (!isRunning()) {
      lastTs = 0;
      return;
    }
    if (dragging) {
      lastTs = ts;
      rafId = window.requestAnimationFrame(tick);
      return;
    }
    if (!lastTs) lastTs = ts;
    const delta = Math.min(ts - lastTs, 120);
    lastTs = ts;
    progress += delta / ABOUT_INTERVAL;
    if (progress >= 1) {
      goTo(index + 1, { silent: true, direction: 1 });
    } else {
      paintProgress();
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId !== null) return;
    lastTs = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTs = 0;
  }

  function sync() {
    const running = isRunning();
    /* `is-paused` mirrors the visitor's explicit pause (button icon state). */
    carousel.classList.toggle('is-paused', !wantPlay);
    if (toggleBtn) {
      const label = wantPlay ? (isEn() ? 'Pause auto slideshow' : 'T\u1EA1m d\u1EEBng t\u1EF1 \u0111\u1ED9ng tr\u00ECnh chi\u1EBFu') : (isEn() ? 'Resume auto slideshow' : 'Ti\u1EBFp t\u1EE5c t\u1EF1 \u0111\u1ED9ng tr\u00ECnh chi\u1EBFu');
      toggleBtn.setAttribute('aria-label', label);
      toggleBtn.setAttribute('title', label);
    }
    if (running) startLoop();
    else stopLoop();
  }

  function setWantPlay(next) {
    wantPlay = !!next;
    if (wantPlay) {
      /* An explicit "play" wins over the hover/focus pause that triggered it:
         playback starts right away and keeps going after the pointer leaves. */
      hoverPaused = false;
      if (doc.activeElement && carousel.contains(doc.activeElement)) {
        armedInFocus = true;
        focusPaused = false;
      }
    }
    sync();
  }

  function hadKeyboardFocus(el) {
    if (!supportsFocusVisible) return true;
    try { return el.matches(':focus-visible'); } catch { return true; }
  }

  /* Keyboard focus entering the carousel pauses playback (WAI-ARIA carousel
     pattern). Pressing "play" re-arms it until focus leaves the carousel. */
  carousel.addEventListener('focusin', (event) => {
    if (armedInFocus) return;
    if (event.relatedTarget && carousel.contains(event.relatedTarget)) return;
    if (!hadKeyboardFocus(event.target)) return;
    focusPaused = true;
    sync();
  }, { signal });
  carousel.addEventListener('focusout', (event) => {
    if (event.relatedTarget && carousel.contains(event.relatedTarget)) return;
    armedInFocus = false;
    if (focusPaused) {
      focusPaused = false;
      sync();
    }
  }, { signal });

  const isHoverPointer = (event) => event.pointerType === 'mouse' || event.pointerType === 'pen';
  carousel.addEventListener('pointerenter', (event) => {
    if (!isHoverPointer(event)) return;
    hoverPaused = true;
    sync();
  }, { signal });
  carousel.addEventListener('pointerleave', (event) => {
    if (!isHoverPointer(event)) return;
    hoverPaused = false;
    sync();
  }, { signal });

  if (prevBtn) prevBtn.addEventListener('click', () => goTo(index - 1, { direction: -1 }), { signal });
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(index + 1, { direction: 1 }), { signal });
  if (toggleBtn) toggleBtn.addEventListener('click', () => setWantPlay(!wantPlay), { signal });
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      if (i === index) {
        progress = 0;
        paintProgress();
        return;
      }
      const forward = i > index || (index === total - 1 && i === 0);
      goTo(i, { direction: forward ? 1 : -1 });
    }, { signal });
  });

  carousel.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (key === 'ArrowLeft') {
      event.preventDefault();
      goTo(index - 1, { direction: -1 });
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      goTo(index + 1, { direction: 1 });
    } else if (key === 'Home' && event.target === carousel) {
      event.preventDefault();
      goTo(0, { direction: -1 });
    } else if (key === 'End' && event.target === carousel) {
      event.preventDefault();
      goTo(total - 1, { direction: 1 });
    } else if ((key === ' ' || key === 'Spacebar') && event.target === carousel) {
      event.preventDefault();
      setWantPlay(!wantPlay);
    }
  }, { signal });

  /* ---------- Swipe / drag on the photo stage ---------- */
  let dragId = null;
  let dragLock = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragDx = 0;
  let dragStartTime = 0;

  function endDrag(event, cancelled) {
    if (dragId === null || (event && event.pointerId !== dragId)) return;
    if (dragLock === 'x' && dragging) {
      const dx = dragDx;
      const elapsed = Math.max(Date.now() - dragStartTime, 1);
      stage.classList.remove('is-dragging');
      dragging = false;
      if (slides[index]) slides[index].style.transform = '';
      if (!cancelled) {
        const far = Math.abs(dx) >= 46;
        const flick = Math.abs(dx) >= 18 && (Math.abs(dx) / elapsed) > 0.35;
        if (far || flick) {
          const dir = dx < 0 ? 1 : -1;
          goTo(index + dir, { direction: dir });
        }
      }
      sync();
    }
    dragId = null;
    dragLock = null;
    dragDx = 0;
  }

  stage.addEventListener('dragstart', (event) => event.preventDefault(), { signal });

  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragId = event.pointerId;
    dragLock = null;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragDx = 0;
    dragStartTime = Date.now();
  }, { signal });

  stage.addEventListener('pointermove', (event) => {
    if (dragId !== event.pointerId) return;
    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;
    if (dragLock === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      dragLock = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (dragLock === 'x') {
        dragging = true;
        stage.classList.add('is-dragging');
        /* Touch/pen already have implicit pointer capture; overriding it makes
           Chrome drop the capture mid-gesture. Only the mouse needs it. */
        if (event.pointerType === 'mouse') {
          try { stage.setPointerCapture(event.pointerId); } catch { /* ignore */ }
        }
      }
    }
    if (dragLock !== 'x') return;
    dragDx = dx;
    if (event.cancelable) event.preventDefault();
    const slide = slides[index];
    if (slide) {
      const shift = Math.max(-110, Math.min(110, dx * 0.26));
      slide.style.transform = 'translate3d(' + shift.toFixed(1) + 'px, 0, 0) rotate(' + (shift * 0.018).toFixed(2) + 'deg)';
    }
  }, { signal });

  stage.addEventListener('pointerup', (event) => endDrag(event, false), { signal });
  stage.addEventListener('pointercancel', (event) => endDrag(event, true), { signal });
  stage.addEventListener('lostpointercapture', () => {
    if (dragging) endDrag(null, true);
  }, { signal });

  doc.addEventListener('visibilitychange', () => sync(), { signal });

  /* Only rotate while the carousel is meaningfully on screen. */
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        sync();
      });
    }, { threshold: [0, 0.25, 0.5] });
    observer.observe(carousel);
  }

  goTo(0, { silent: true, initial: true });
  sync();

  return {
    goTo,
    dispose() {
      controller.abort();
      stopLoop();
      clearLeaving();
      if (observer) observer.disconnect();
    }
  };
}
