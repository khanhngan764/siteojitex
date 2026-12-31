import { REDUCE_MOTION } from '../lib/motion.js';

/**
 * Lazy-loading presentation for the content sections.
 *
 * - First time a section scrolls near the viewport, a paper-tone skeleton veil
 *   with a shimmer and a loading hairline covers it for a short beat; then the
 *   veil fades away and its tiles (product cards, member cards, chips…) cascade
 *   in one after another.
 * - Menu / in-page anchor clicks replay the same loading beat: the veil is
 *   raised the moment the click starts (so the destination already looks like
 *   it is fetching while the eased scroll travels there) and is released on
 *   arrival, together with features/choreography.js's focus-in.
 * - Reduced motion skips the veil and the stagger entirely.
 *
 * Loader nodes are created here with plain DOM (no React state) and removed on
 * dispose, so the static React tree stays untouched.
 */
const SECTION_IDS = ['gioi-thieu', 'khoanh-khac', 'san-pham', 'giai-phap', 'thanh-vien', 'tin-tuc', 'lien-he'];

/* Short "fetching" beat before a scroll-triggered skeleton gives way to content. */
const HOLD_MS = 430;

const STAGGER_STEP_MS = 55;
const STAGGER_MAX_MS = 385;
const STAGGER_MS = 520;
const STAGGER_EASE = 'cubic-bezier(.22, .61, .36, 1)';

/* Non-interactive tiles that cascade in when a section finishes loading. */
const STAGGER_SELECTORS = {
  'gioi-thieu': '.values__chips span',
  'san-pham': '.product-item',
  'giai-phap': '.sol-tab',
  'thanh-vien': '.member-card',
  'tin-tuc': '.news-feature__body > *, .news-card__body > *, .news-link',
  'lien-he': '.contact-method'
};

function buildLoader() {
  const loader = document.createElement('div');
  loader.className = 'section-lazy';
  loader.setAttribute('aria-hidden', 'true');
  loader.innerHTML =
    '<div class="section-lazy__inner container">' +
      '<div class="section-lazy__head">' +
        '<span class="section-lazy__pill"></span>' +
        '<span class="section-lazy__status"><i></i><i></i><i></i>Đang tải</span>' +
      '</div>' +
      '<span class="section-lazy__title"></span>' +
      '<span class="section-lazy__title section-lazy__title--short"></span>' +
      '<span class="section-lazy__line"></span>' +
      '<span class="section-lazy__line section-lazy__line--short"></span>' +
      '<div class="section-lazy__tiles">' +
        '<span class="section-lazy__tile"></span>'.repeat(4) +
      '</div>' +
    '</div>' +
    '<span class="section-lazy__progress"></span>';
  return loader;
}

const NOOP_API = {
  start: () => null,
  finish: () => {},
  cancel: () => {},
  load: () => null,
  isLoaded: () => true,
  dispose() {}
};

export function initLazySections({ skipInView = false } = {}) {
  const sections = SECTION_IDS
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!sections.length) return NOOP_API;

  /* Accessibility first: no skeleton veil and no stagger under reduced motion. */
  if (REDUCE_MOTION) {
    sections.forEach((section) => {
      section.classList.add('is-lazy-loaded');
      section.dataset.lazyState = 'loaded';
    });
    return NOOP_API;
  }

  const states = new Map();
  let observer = null;

  function clearAnimations(state) {
    if (!state.animations.length) return;
    state.animations.forEach((animation) => {
      try { animation.cancel(); } catch { /* already finished */ }
    });
    state.animations = [];
  }

  function playStagger(section) {
    const state = states.get(section);
    if (!state) return;
    clearAnimations(state);
    const selector = STAGGER_SELECTORS[section.id];
    if (!selector || typeof Element.prototype.animate !== 'function') return;
    const items = Array.from(section.querySelectorAll(selector)).filter((el) => !el.hidden);
    if (!items.length) return;
    state.animations = items.map((el, index) => el.animate(
      [
        { opacity: 0, transform: 'translateY(16px) scale(.985)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ],
      {
        duration: STAGGER_MS,
        delay: Math.min(index * STAGGER_STEP_MS, STAGGER_MAX_MS),
        easing: STAGGER_EASE,
        fill: 'backwards'
      }
    ));
  }

  function settle(section, state) {
    state.loading = false;
    state.loaded = true;
    section.classList.remove('is-lazy-loading');
    section.classList.add('is-lazy-loaded');
    section.dataset.lazyState = 'loaded';
    section.removeAttribute('aria-busy');
  }

  /**
   * Raise the skeleton veil. Returns a run token so an auto-finish timer can
   * never resolve a newer run (e.g. a menu click that interrupted it).
   */
  function start(section) {
    const state = states.get(section);
    if (!state) return null;
    state.token += 1;
    if (state.timer) {
      window.clearTimeout(state.timer);
      state.timer = 0;
    }
    state.loading = true;
    section.classList.remove('is-lazy-loaded');
    section.classList.add('is-lazy-loading');
    section.dataset.lazyState = 'loading';
    section.setAttribute('aria-busy', 'true');
    return state.token;
  }

  /** Release the veil, mark the section loaded and cascade its tiles. */
  function finish(section, token, { animate = true } = {}) {
    const state = states.get(section);
    if (!state || !state.loading) return;
    if (token != null && token !== state.token) return;
    state.token += 1;
    if (state.timer) {
      window.clearTimeout(state.timer);
      state.timer = 0;
    }
    settle(section, state);
    if (animate) playStagger(section);
  }

  /** Start loading and auto-finish after `hold` ms (scroll-triggered path). */
  function load(section, options = {}) {
    const token = start(section);
    if (token == null) return null;
    const state = states.get(section);
    const hold = Number.isFinite(options.hold) ? Math.max(0, options.hold) : HOLD_MS;
    state.timer = window.setTimeout(() => finish(section, token), hold);
    return token;
  }

  /**
   * Interrupted navigation: drop the veil without marking a never-reached
   * section as loaded, so its first real scroll still plays the lazy beat.
   */
  function cancel(section) {
    const state = states.get(section);
    if (!state || !state.loading) return;
    state.token += 1;
    if (state.timer) {
      window.clearTimeout(state.timer);
      state.timer = 0;
    }
    state.loading = false;
    section.classList.remove('is-lazy-loading');
    section.removeAttribute('aria-busy');
    if (state.loaded) {
      section.classList.add('is-lazy-loaded');
      section.dataset.lazyState = 'loaded';
    } else {
      section.dataset.lazyState = 'idle';
    }
  }

  sections.forEach((section) => {
    section.append(buildLoader());
    section.dataset.lazyState = 'idle';
    states.set(section, { loaded: false, loading: false, token: 0, timer: 0, animations: [] });
  });

  /* In-app navigation (`skipInView`): content is already in memory, so
     sections that are on screen right away settle immediately — no fake
     loading veil on every page swap. Sections below the fold still play the
     lazy beat when scrolled into view. */
  const settled = new Set();
  if (skipInView) {
    const viewportH = window.innerHeight || document.documentElement.clientHeight || 0;
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < viewportH && rect.bottom > 0) {
        settle(section, states.get(section));
        settled.add(section);
      }
    });
  }

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const section = entry.target;
        obs.unobserve(section);
        const state = states.get(section);
        if (!state || state.loaded || state.loading) return;
        load(section);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });
    sections.forEach((section) => {
      if (!settled.has(section)) observer.observe(section);
    });
  } else {
    /* Very old browsers: no placeholder, content simply appears. */
    sections.forEach((section) => {
      if (!settled.has(section)) load(section, { hold: 0 });
    });
  }

  return {
    start,
    finish,
    cancel,
    load,
    isLoaded(section) {
      const state = states.get(section);
      return !!(state && state.loaded);
    },
    dispose() {
      if (observer) observer.disconnect();
      states.forEach((state, section) => {
        if (state.timer) window.clearTimeout(state.timer);
        clearAnimations(state);
        section.classList.remove('is-lazy-loading');
        section.removeAttribute('aria-busy');
        section.removeAttribute('data-lazy-state');
        const loader = section.querySelector(':scope > .section-lazy');
        if (loader) loader.remove();
      });
      states.clear();
    }
  };
}
