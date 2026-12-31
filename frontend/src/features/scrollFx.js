import { $$ } from '../lib/dom.js';
import { REDUCE_MOTION } from '../lib/motion.js';

/**
 * Scroll FX — extra on-scroll choreography layered over features/reveal.js
 * and features/lazySections.js (both left untouched).
 *
 * - Adds `.is-inview` to every content section the first time it enters the
 *   viewport (drives the decorative wave draw-ins in scroll-fx.css).
 * - Publishes a normalised travel value `--fx-p` (-1..1) on each section while
 *   it is near the viewport, so decorative blobs / accent lines / paper-dot
 *   backgrounds drift at their own pace while scrolling.
 * - Normalises decorative SVG `pathLength` (and staggers parallel lines) so
 *   CSS can draw them with `stroke-dashoffset`.
 *
 * Everything is CSS-gated behind `html.fx-on`, which this module only adds
 * when reduced motion is off. Under reduced motion it removes the class and
 * attaches nothing.
 */
const STROKE_SELECTORS = [
  '.hero__waves',
  '.hero__corr',
  '.hero__title .mark-swash svg',
  '.stats__deco',
  '.about__corr',
  '.tour__wave',
  '.products__corr',
  '.solutions__corr',
  '.contact__corr'
];

const STROKE_STEP_MS = 90;
const SECTION_SELECTOR = 'main section[id], footer.footer';

export function initScrollFx() {
  const html = document.documentElement;
  const noop = { dispose() {} };

  if (REDUCE_MOTION || typeof IntersectionObserver !== 'function') {
    html.classList.remove('fx-on');
    return noop;
  }

  html.classList.add('fx-on');

  const controller = new AbortController();
  const { signal } = controller;

  /* ---- Decorative SVG waves: mark for stroke draw-in ---- */
  const touchedPaths = [];
  const strokeSvgs = [];

  STROKE_SELECTORS.forEach((selector) => {
    const svg = document.querySelector(selector);
    if (!svg) return;
    svg.classList.add('fx-stroke');
    strokeSvgs.push(svg);
    Array.from(svg.querySelectorAll('path')).forEach((path, index) => {
      if (!path.hasAttribute('pathLength')) {
        path.setAttribute('pathLength', '1');
        touchedPaths.push(path);
      }
      path.style.setProperty('--fx-d', `${Math.min(index, 8) * STROKE_STEP_MS}ms`);
    });
  });

  /* ---- Section entry flag ---- */
  const sections = $$(SECTION_SELECTOR);

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-inview');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });

  const vhNow = () => window.innerHeight || html.clientHeight || 0;

  /* Sections already on screen at boot (hero, footer on short pages) get
     `.is-inview` after fonts settle + two frames, so the measured layout is
     final and the first paint shows the "before" state for the stroke /
     hairline transitions to animate from. Sections below the fold are
     observed and marked the first time they scroll in. */
  const pendingFrames = [];
  let disposed = false;
  const begin = () => {
    if (disposed) return;
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < vhNow() * 0.94 && rect.bottom > 0) {
        pendingFrames.push(window.requestAnimationFrame(() => {
          pendingFrames.push(window.requestAnimationFrame(() => {
            if (!disposed) section.classList.add('is-inview');
          }));
        }));
      } else {
        observer.observe(section);
      }
    });
  };
  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(begin, begin);
  } else {
    begin();
  }

  /* ---- Per-section scroll progress for parallax decor ---- */
  function updateParallax() {
    const vh = vhNow() || 1;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      /* Far off-screen: nothing to paint. */
      if (rect.bottom < -vh * 0.75 || rect.top > vh * 1.75) continue;
      const center = rect.top + rect.height / 2;
      const denom = vh / 2 + rect.height / 2;
      let p = denom > 0 ? (vh / 2 - center) / denom : 0;
      p = Math.max(-1, Math.min(1, p));
      const value = p.toFixed(3);
      if (section.dataset.fxP !== value) {
        section.dataset.fxP = value;
        section.style.setProperty('--fx-p', value);
      }
    }
  }

  let ticking = false;
  function requestParallax() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      ticking = false;
      updateParallax();
    });
  }

  window.addEventListener('scroll', requestParallax, { passive: true, signal });
  window.addEventListener('resize', requestParallax, { passive: true, signal });
  updateParallax();

  /* ---- Hero pointer parallax (desktop / fine pointer only) ---- */
  const hero = document.querySelector('.hero');
  const heroFinePointer = window.matchMedia ? window.matchMedia('(pointer: fine)') : null;
  let heroPointerBound = false;
  const onHeroPointerMove = (event) => {
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    hero.style.setProperty('--mx', x.toFixed(3));
    hero.style.setProperty('--my', y.toFixed(3));
  };
  const onHeroPointerLeave = () => {
    if (!hero) return;
    hero.style.setProperty('--mx', '0');
    hero.style.setProperty('--my', '0');
  };
  const bindHeroPointer = () => {
    if (!hero || heroPointerBound || (heroFinePointer && !heroFinePointer.matches)) return;
    hero.addEventListener('pointermove', onHeroPointerMove, { passive: true, signal });
    hero.addEventListener('pointerleave', onHeroPointerLeave, { passive: true, signal });
    heroPointerBound = true;
  };
  const unbindHeroPointer = () => {
    if (!hero) return;
    hero.removeEventListener('pointermove', onHeroPointerMove);
    hero.removeEventListener('pointerleave', onHeroPointerLeave);
    hero.style.removeProperty('--mx');
    hero.style.removeProperty('--my');
    heroPointerBound = false;
  };
  const syncHeroPointer = () => {
    if (heroFinePointer && heroFinePointer.matches) bindHeroPointer();
    else unbindHeroPointer();
  };
  if (heroFinePointer && typeof heroFinePointer.addEventListener === 'function') {
    heroFinePointer.addEventListener('change', syncHeroPointer, { signal });
  }
  syncHeroPointer();

  return {
    dispose() {
      disposed = true;
      controller.abort();
      observer.disconnect();
      pendingFrames.forEach((id) => window.cancelAnimationFrame(id));

      sections.forEach((section) => {
        section.classList.remove('is-inview');
        section.style.removeProperty('--fx-p');
        delete section.dataset.fxP;
      });

      strokeSvgs.forEach((svg) => {
        svg.classList.remove('fx-stroke');
        Array.from(svg.querySelectorAll('path')).forEach((path) => {
          path.style.removeProperty('--fx-d');
        });
      });

      touchedPaths.forEach((path) => path.removeAttribute('pathLength'));
      unbindHeroPointer();
      if (hero) {
        hero.style.removeProperty('--mx');
        hero.style.removeProperty('--my');
      }

      html.classList.remove('fx-on');
    }
  };
}
