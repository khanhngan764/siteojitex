/**
 * Tiny client-side navigation layer for the static multi-page shell.
 *
 * The site is still a set of real URLs (`/`, `/gioi-thieu`, `/san-pham`, …)
 * that can be opened, refreshed, shared and crawled directly. Once the app is
 * running, clicking an internal page link no longer tears down the whole
 * document: the click is intercepted, the URL is updated with the History API
 * and React swaps only the page content while the header / footer stay put.
 *
 * - `navigate(url)` is also used by plain-JS features (e.g. the product modal
 *   quote button) so they get the same in-app transition.
 * - Back / Forward restore the previous page and its reading position
 *   (`history.scrollRestoration = 'manual'` + a per-history-entry scroll map).
 * - In-page `#anchors` are left to `features/choreography.js` and the browser.
 * - Modified clicks (new tab / window), external URLs, `tel:` / `mailto:` and
 *   file downloads are never intercepted.
 */
import { useSyncExternalStore } from 'react';
import { normalizePath } from './routes.js';
import { REDUCE_MOTION } from './motion.js';

const listeners = new Set();
const scrollPositions = new Map();

const API_PATH = /^\/api(\/|$)/;
const ASSET_PATH = /\.[a-z0-9]{2,5}$/i;
const PAGE_SUFFIX = /\.html?$/i;

let current = null;
let started = false;
let seq = 0;
let keySeq = 0;
let persistTimer = 0;
const PERSIST_DELAY = 140;

function makeKey() {
  keySeq += 1;
  return 'h' + Date.now().toString(36) + keySeq.toString(36);
}

function readUrl() {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash
  };
}

/** Two URLs show the same page component when their normalised path matches. */
function viewOf(loc) {
  return normalizePath(loc.pathname);
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function anchorFor(hash) {
  if (!hash || hash.length < 2) return null;
  return document.getElementById(safeDecode(hash.slice(1)));
}

/** Instant scroll (bypasses the CSS `scroll-behavior: smooth` used for anchors). */
function jumpTo(y) {
  const top = Math.max(0, Number(y) || 0);
  try {
    window.scrollTo({ top, left: 0, behavior: 'instant' });
  } catch {
    window.scrollTo(0, top);
  }
}

function jumpToAnchor(hash) {
  const target = anchorFor(hash);
  if (!target) return false;
  try {
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
  } catch {
    target.scrollIntoView();
  }
  return true;
}

function smoothTop() {
  if (REDUCE_MOTION) {
    jumpTo(0);
    return;
  }
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  } catch {
    jumpTo(0);
  }
}

/**
 * Scroll the freshly mounted page to where it should start:
 * - first document load: leave the native position / hash jump alone, only
 *   restore a reading position saved before a reload;
 * - client-side navigation: top of the page (or a destination hash target);
 * - Back / Forward: previous reading position, then hash target, then top.
 */
export function restoreScrollFor(loc) {
  if (!loc) return;
  if (loc.action === 'init') {
    if (loc.scrollY > 0) jumpTo(loc.scrollY);
    return;
  }
  if (loc.scrollY > 0) {
    jumpTo(loc.scrollY);
    return;
  }
  if (loc.hash && jumpToAnchor(loc.hash)) return;
  jumpTo(0);
}

/** Returns the current history entry state, tagging the entry if needed. */
function stateOfCurrentEntry() {
  const existing = window.history.state;
  if (existing && existing.__oj && existing.key) return existing;
  const next = {
    ...(existing && typeof existing === 'object' ? existing : {}),
    __oj: 1,
    key: makeKey(),
    scrollY: window.scrollY || 0
  };
  try {
    window.history.replaceState(next, '');
  } catch {
    /* ignore */
  }
  return next;
}

function readInitialLocation() {
  const loc = readUrl();
  const state = stateOfCurrentEntry();
  const scrollY = Number.isFinite(state.scrollY) ? state.scrollY : 0;
  return { ...loc, key: state.key, action: 'init', scrollY, sameView: true, seq };
}

function cancelPersist() {
  if (!persistTimer) return;
  window.clearTimeout(persistTimer);
  persistTimer = 0;
}

/**
 * Write the current reading position into both the in-memory map and the
 * active history entry. Persisting it in `history.state` (not only on
 * `pagehide`, which Chromium does not reliably fire before a reload) is what
 * lets a refresh reopen the page at the same spot.
 */
function writeCurrentScroll() {
  if (!current) return;
  const state = stateOfCurrentEntry();
  const key = state.key || current.key;
  const scrollY = Math.max(0, window.scrollY || 0);
  scrollPositions.set(key, scrollY);
  if (state.scrollY === scrollY) return;
  try {
    window.history.replaceState({ ...state, __oj: 1, key, scrollY }, '');
  } catch {
    /* ignore */
  }
}

function emit(next) {
  seq += 1;
  current = { ...next, seq };
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (error) {
      console.error(error);
    }
  });
}

function clearReady() {
  delete document.documentElement.dataset.appReady;
}

/** Snapshot of the current location, stable until the next navigation. */
export function getLocation() {
  if (!current) current = readInitialLocation();
  return current;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** React hook: re-renders the caller whenever the in-app location changes. */
export function useRouterLocation() {
  return useSyncExternalStore(subscribe, getLocation, getLocation);
}

/**
 * Navigate to an internal URL without reloading the document.
 * Returns `false` when the URL has to be handled by the browser instead.
 */
export function navigate(to, { replace = false } = {}) {
  let url;
  try {
    url = new URL(to, window.location.href);
  } catch {
    return false;
  }
  if (url.origin !== window.location.origin) {
    window.location.href = url.href;
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;

  const here = readUrl();
  const hereHref = here.pathname + here.search + here.hash;
  const nextHref = url.pathname + url.search + url.hash;

  /* Same URL: a plain page link acts as a smooth "back to top", while a link
     carrying a query (e.g. the active About topic) is a no-op. */
  if (nextHref === hereHref) {
    if (!url.hash && !url.search) smoothTop();
    return true;
  }

  getLocation();
  const sameView = viewOf(here) === viewOf(url);
  cancelPersist();

  /* Remember the reading position of the entry being left so Back / Forward
     and reloads can return the visitor to it. */
  const prevState = stateOfCurrentEntry();
  const leaveY = window.scrollY || 0;
  scrollPositions.set(prevState.key, leaveY);
  try {
    window.history.replaceState({ ...prevState, __oj: 1, key: prevState.key, scrollY: leaveY }, '');
  } catch {
    /* ignore */
  }

  const nextKey = replace ? prevState.key : makeKey();
  scrollPositions.set(nextKey, 0);
  try {
    if (replace) window.history.replaceState({ __oj: 1, key: nextKey, scrollY: 0 }, '', nextHref);
    else window.history.pushState({ __oj: 1, key: nextKey, scrollY: 0 }, '', nextHref);
  } catch {
    return false;
  }

  if (!sameView) clearReady();
  emit({
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    key: nextKey,
    action: 'navigate',
    scrollY: 0,
    sameView
  });

  if (sameView) {
    /* Same page, query-only change: the page handles its own scrolling
       (AboutTopic glides to its topic section); returning to the plain page
       URL or jumping to a hash target glides back up. */
    if (url.hash && url.hash !== here.hash) {
      if (!jumpToAnchor(url.hash) && !url.search) smoothTop();
    } else if (!url.search && here.search) {
      smoothTop();
    }
  }
  return true;
}

/**
 * Replace the current URL without adding a history entry (used when a feature
 * cleans a query parameter, e.g. `/lien-he?quote=…` → `/lien-he`). Keeps the
 * router snapshot / history key in sync so later Back / Forward stays correct.
 */
export function replaceUrl(to) {
  let url;
  try {
    url = new URL(to, window.location.href);
  } catch {
    return false;
  }
  if (url.origin !== window.location.origin) return false;

  const here = readUrl();
  const nextHref = url.pathname + url.search + url.hash;
  if (nextHref === here.pathname + here.search + here.hash) return true;

  const prev = getLocation();
  const sameView = viewOf(here) === viewOf(url);
  cancelPersist();
  const state = stateOfCurrentEntry();
  const key = state.key || prev.key;
  const scrollY = Math.max(0, window.scrollY || 0);
  try {
    window.history.replaceState({ ...state, __oj: 1, key, scrollY }, '', nextHref);
  } catch {
    return false;
  }
  scrollPositions.set(key, scrollY);
  emit({
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    key,
    action: 'replace',
    scrollY: 0,
    sameView
  });
  return true;
}

function onClick(event) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const target = event.target;
  const link = target && target.closest ? target.closest('a[href]') : null;
  if (!link) return;
  if (link.target && link.target !== '_self') return;
  if (link.hasAttribute('download')) return;
  if (link.classList.contains('skip-link')) return;

  const raw = link.getAttribute('href');
  /* Pure in-page anchors belong to features/choreography.js or the browser. */
  if (!raw || raw.charAt(0) === '#') return;

  let url;
  try {
    url = new URL(raw, window.location.href);
  } catch {
    return;
  }
  if (url.origin !== window.location.origin) return;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (API_PATH.test(url.pathname)) return;
  if (ASSET_PATH.test(url.pathname) && !PAGE_SUFFIX.test(url.pathname)) return;

  const here = readUrl();
  const sameDocument = url.pathname === here.pathname && url.search === here.search;
  if (sameDocument && url.hash && url.hash.length > 1 && anchorFor(url.hash)) {
    /* Same-page anchor with a real target: let choreography / the browser
       handle the smooth scroll and its own history entry. */
    return;
  }

  event.preventDefault();
  navigate(url.pathname + url.search + url.hash);
}

function onPopState() {
  cancelPersist();
  const loc = readUrl();
  const state = window.history.state;
  const prev = current;
  const sameView = prev ? viewOf(prev) === viewOf(loc) : false;

  let key;
  let saved = 0;
  if (state && state.__oj && state.key) {
    key = state.key;
    saved = scrollPositions.has(key)
      ? scrollPositions.get(key)
      : (Number.isFinite(state.scrollY) ? state.scrollY : 0);
  } else {
    /* Entries created outside the router (e.g. an in-page hash pushed by
       choreography) get tagged so a later Back / Forward can restore them. */
    key = makeKey();
    saved = scrollPositions.has(key) ? scrollPositions.get(key) : 0;
    try {
      window.history.replaceState(
        { ...(state && typeof state === 'object' ? state : {}), __oj: 1, key, scrollY: 0 },
        ''
      );
    } catch {
      /* ignore */
    }
  }

  if (!sameView) clearReady();
  emit({ ...loc, key, action: 'pop', scrollY: saved, sameView });
}

/** Attach the global link + history listeners once. Returns a dispose fn. */
export function initRouter() {
  if (started) return () => {};
  started = true;
  getLocation();

  /* The router restores scroll itself; native restoration would fight it. */
  if ('scrollRestoration' in window.history) {
    try {
      window.history.scrollRestoration = 'manual';
    } catch {
      /* ignore */
    }
  }

  const onScroll = () => {
    if (!current) return;
    scrollPositions.set(current.key, window.scrollY || 0);
    if (persistTimer) return;
    persistTimer = window.setTimeout(() => {
      persistTimer = 0;
      writeCurrentScroll();
    }, PERSIST_DELAY);
  };

  /* Flush the reading position when the page is being hidden / unloaded so a
     reload or tab discard restores it. */
  const flush = () => {
    cancelPersist();
    writeCurrentScroll();
  };
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') flush();
  };

  document.addEventListener('click', onClick);
  window.addEventListener('popstate', onPopState);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    started = false;
    cancelPersist();
    document.removeEventListener('click', onClick);
    window.removeEventListener('popstate', onPopState);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pagehide', flush);
    window.removeEventListener('beforeunload', flush);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
