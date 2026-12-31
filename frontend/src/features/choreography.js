import { $, $$ } from '../lib/dom.js';
import { REDUCE_MOTION } from '../lib/motion.js';

/**
 * Choreographed in-page navigation for the single-page site.
 *
 * - Custom easeInOutCubic scroll (`smoothScrollTo`) that the visitor can
 *   interrupt at any time with wheel / touch / keyboard input.
 * - Menu & in-page anchors: land on the section, then "rack focus" its content
 *   from softly blurred to sharp in a short stagger (`playFocusIn`).
 * - Back-to-top arrow: progress ring + arrow launch, hero refocuses on arrival
 *   (and the odometer replays through `odometer.animate`).
 * - Header state, back-to-top visibility and scroll-spy live in `handleScroll`.
 */
const FOCUS_MS = 1000;
const FOCUS_STAGGER = 65;
const FOCUS_MAX_DELAY = 520;

const SPY_SECTIONS = [
  { id: 'trang-chu', nav: 'trang-chu' },
  { id: 'gioi-thieu', nav: 'gioi-thieu' },
  { id: 'san-pham', nav: 'san-pham' },
  { id: 'thanh-vien', nav: 'thanh-vien' },
  { id: 'tin-tuc', nav: 'tin-tuc' },
  { id: 'lien-he', nav: 'lien-he' }
];

export function initChoreography({ odometer, lazy, pageNav = null }) {
  /* `pageNav === null` Ã¢â€ â€™ home page (scroll-spy across sections).
     On a standalone page it is the fixed active menu key, or '' for 404. */
  const fixedNav = pageNav !== null;
  const doc = document;
  const htmlRoot = doc.documentElement;
  const header = $('#siteHeader');
  const backToTop = $('#backToTop');
  const scrollProgressBar = $('#scrollProgressBar');
  const navLinks = $$('.nav-link');
  const statsBlock = $('.stats');
  const heroScroll = $('.hero__scroll');

  let scrollAnim = null;
  let focusRun = 0;
  let scrollTicking = false;

  const controller = new AbortController();
  const { signal } = controller;

  /* ------------------------------------------------------------------ */
  /*  Eased programmatic scrolling                                       */
  /* ------------------------------------------------------------------ */
  function scrollMaxY() {
    return Math.max(0, Math.max(htmlRoot.scrollHeight, doc.body ? doc.body.scrollHeight : 0) - window.innerHeight);
  }

  function cancelSmoothScroll() {
    if (!scrollAnim) return;
    const anim = scrollAnim;
    scrollAnim = null;
    if (anim.raf) window.cancelAnimationFrame(anim.raf);
    htmlRoot.style.scrollBehavior = anim.prevBehavior;
    htmlRoot.classList.remove('is-smooth-scrolling');
    if (anim.onCancel) anim.onCancel();
  }

  function smoothScrollTo(targetY, options = {}) {
    cancelSmoothScroll();
    const startY = window.pageYOffset || window.scrollY || 0;
    const endY = Math.max(0, Math.min(scrollMaxY(), Math.round(targetY)));
    const dist = endY - startY;
    if (REDUCE_MOTION || options.instant || Math.abs(dist) < 2) {
      window.scrollTo(0, endY);
      if (options.onProgress) options.onProgress(1);
      if (options.onDone) options.onDone();
      handleScroll();
      return;
    }
    const duration = options.duration || Math.min(1500, Math.max(700, Math.abs(dist) * 0.85));
    const prevBehavior = htmlRoot.style.scrollBehavior;
    /* CSS `scroll-behavior: smooth` would swallow every frame of our tween. */
    htmlRoot.style.scrollBehavior = 'auto';
    htmlRoot.classList.add('is-smooth-scrolling');
    const anim = { raf: 0, prevBehavior, onCancel: options.onCancel };
    scrollAnim = anim;
    let startTime = null;
    function frame(now) {
      if (scrollAnim !== anim) return;
      if (startTime === null) startTime = now;
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY + dist * eased);
      if (options.onProgress) options.onProgress(eased, t);
      if (t < 1) {
        anim.raf = window.requestAnimationFrame(frame);
        return;
      }
      scrollAnim = null;
      htmlRoot.style.scrollBehavior = prevBehavior;
      htmlRoot.classList.remove('is-smooth-scrolling');
      if (options.onProgress) options.onProgress(1, 1);
      if (options.onDone) options.onDone();
      handleScroll();
    }
    anim.raf = window.requestAnimationFrame(frame);
  }

  /* Wheel, touch or keyboard input always takes over from programmatic scroll. */
  ['wheel', 'touchstart', 'keydown'].forEach((type) => {
    window.addEventListener(type, cancelSmoothScroll, { passive: true, signal });
  });

  function anchorFromHash(hash) {
    if (!hash || hash.charAt(0) !== '#' || hash.length < 2) return null;
    let id = hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* keep the raw id */ }
    return doc.getElementById(id);
  }

  function anchorScrollY(target) {
    if (!target) return 0;
    if (target.id === 'trang-chu') return 0;
    const pad = parseFloat(window.getComputedStyle(htmlRoot).scrollPaddingTop) || 0;
    const margin = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
    return target.getBoundingClientRect().top + (window.pageYOffset || window.scrollY || 0) - pad - margin;
  }

  function sectionOf(target) {
    if (!target) return null;
    if (target.tagName === 'SECTION') return target;
    return target.closest ? target.closest('section') : null;
  }

  /* ------------------------------------------------------------------ */
  /*  Focus-in (rack focus)                                              */
  /* ------------------------------------------------------------------ */
  function focusTargetsFor(section) {
    if (!section) return [];
    const nodes = section.querySelectorAll('[data-reveal], .product-grid, .member-grid');
    const list = [];
    Array.prototype.forEach.call(nodes, (el) => {
      /* Skip a block that sits inside another block already being focused. */
      const parent = el.parentElement;
      const outer = parent && parent.closest ? parent.closest('[data-reveal], .product-grid, .member-grid') : null;
      if (outer && section.contains(outer)) return;
      list.push(el);
    });
    list.sort((a, b) => ((a.compareDocumentPosition(b) & 4) ? -1 : 1));
    return list;
  }

  function playFocusIn(section) {
    if (REDUCE_MOTION || !section) return;
    const items = focusTargetsFor(section);
    if (!items.length) return;
    const run = ++focusRun;
    items.forEach((el, index) => {
      if (el.hasAttribute('data-reveal')) el.classList.add('is-revealed');
      el.classList.remove('is-focusing');
      el.style.setProperty('--focus-delay', Math.min(index * FOCUS_STAGGER, FOCUS_MAX_DELAY) + 'ms');
    });
    /* One reflow so every element restarts the keyframes together. */
    void section.offsetWidth;
    items.forEach((el) => el.classList.add('is-focusing'));
    /* Returning to the hero replays the odometer in step with the focus-in. */
    if (statsBlock && section.contains(statsBlock) && odometer) odometer.animate();
    window.setTimeout(() => {
      if (run !== focusRun) return;
      items.forEach((el) => el.classList.remove('is-focusing'));
    }, FOCUS_MS + FOCUS_MAX_DELAY + 160);
  }

  doc.addEventListener('animationend', (event) => {
    if (event.animationName !== 'focusIn') return;
    const el = event.target;
    if (el && el.classList && el.classList.contains('is-focusing')) el.classList.remove('is-focusing');
  }, { signal });

  /* ------------------------------------------------------------------ */
  /*  Header state, scroll spy & back-to-top visibility                  */
  /* ------------------------------------------------------------------ */
  function applyNavState(active) {
    navLinks.forEach((link) => {
      const isActive = !!active && link.getAttribute('data-nav') === active;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', fixedNav ? 'page' : 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function updateScrollSpy(y) {
    /* Standalone pages show a single section: their menu item stays active. */
    if (fixedNav) {
      applyNavState(pageNav || null);
      return;
    }
    const scrollY = typeof y === 'number' ? y : (window.pageYOffset || window.scrollY || 0);
    const probe = scrollY + (window.innerWidth > 760 ? 150 : 115);
    let active = 'trang-chu';
    SPY_SECTIONS.forEach((item) => {
      const el = doc.getElementById(item.id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + scrollY;
      if (top <= probe) active = item.nav;
    });
    applyNavState(active);
  }

  function handleScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      const y = window.pageYOffset || window.scrollY || 0;
      const max = scrollMaxY();
      if (header) header.classList.toggle('is-scrolled', y > 24);
      if (backToTop) backToTop.classList.toggle('is-visible', y > 680 || !!scrollAnim);
      if (scrollProgressBar) {
        const p = max > 0 ? Math.max(0, Math.min(1, y / max)) : 0;
        scrollProgressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (heroScroll) heroScroll.classList.toggle('is-hidden', y > 120);
      updateScrollSpy(y);
      scrollTicking = false;
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true, signal });
  window.addEventListener('resize', () => updateScrollSpy(), { passive: true, signal });
  const initialSpyTimer = window.setTimeout(handleScroll, 250);

  /* ------------------------------------------------------------------ */
  /*  Back to top: eased flight + progress ring, hero refocuses on arrival */
  /* ------------------------------------------------------------------ */
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      const hero = doc.getElementById('trang-chu');
      const resetTopBtn = () => {
        backToTop.classList.remove('is-returning');
        backToTop.style.removeProperty('--top-progress');
      };
      backToTop.classList.remove('is-returning');
      void backToTop.offsetWidth;
      backToTop.classList.add('is-returning');
      backToTop.style.setProperty('--top-progress', '0');
      smoothScrollTo(0, {
        duration: 1150,
        onProgress: (eased) => {
          backToTop.style.setProperty('--top-progress', eased.toFixed(3));
        },
        onDone: () => {
          resetTopBtn();
          if (hero) playFocusIn(hero);
        },
        onCancel: resetTopBtn
      });
    }, { signal });
  }

  /* ------------------------------------------------------------------ */
  /*  Menu, footer & in-page anchors: eased scroll, then focus-in        */
  /* ------------------------------------------------------------------ */
  doc.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest ? event.target.closest('a[href]') : null;
    if (!link || link.classList.contains('skip-link')) return;
    /* Footer "Về đầu trang" on standalone pages: stay on the current page and
       glide to the top (the href="#" fallback still works without JS). */
    if (link.hasAttribute('data-scroll-top') && link.getAttribute('href') === '#') {
      event.preventDefault();
      const hero = doc.getElementById('trang-chu');
      smoothScrollTo(0, {
        onDone: () => {
          if (hero) playFocusIn(hero);
        }
      });
      return;
    }
    const href = link.getAttribute('href');
    if (!href || href.charAt(0) !== '#' || href.length < 2) return;
    const target = anchorFromHash(href);
    if (!target) return;
    event.preventDefault();
    const section = sectionOf(target);
    /* Lazy-load beat for content sections (the hero keeps its pure focus-in):
       the skeleton veil rises as soon as the click starts and is released on
       arrival, right alongside the focus-in and tile stagger. */
    const lazyTarget = lazy && section && section.id !== 'trang-chu' && section.querySelector(':scope > .section-lazy')
      ? section
      : null;
    const lazyToken = lazyTarget ? lazy.start(lazyTarget) : null;
    let hashUpdated = href === location.hash;
    if (!hashUpdated) {
      try {
        history.pushState(null, '', href);
        hashUpdated = true;
      } catch { /* file:// fallback below */ }
    }
    smoothScrollTo(anchorScrollY(target), {
      onDone: () => {
        /* If the URL could not be updated up-front, do it once we have landed
           so no native jump interrupts the tween. */
        if (!hashUpdated) {
          try { location.hash = href; } catch { /* ignore */ }
        }
        if (lazyTarget) lazy.finish(lazyTarget, lazyToken);
        if (section) playFocusIn(section);
      },
      onCancel: () => {
        if (lazyTarget) lazy.cancel(lazyTarget);
      }
    });
  }, { signal });

  handleScroll();

  return {
    smoothScrollTo,
    playFocusIn,
    handleScroll,
    dispose() {
      controller.abort();
      window.clearTimeout(initialSpyTimer);
      cancelSmoothScroll();
      if (scrollProgressBar) scrollProgressBar.style.transform = '';
    }
  };
}



