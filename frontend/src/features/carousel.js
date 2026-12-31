import { $, $$ } from '../lib/dom.js';
import { REDUCE_MOTION, motionBehavior } from '../lib/motion.js';

/**
 * "Khoảnh khắc Ojitex" photo tour carousel.
 *
 * Features: 6s autoplay with a progress bar in the active thumbnail, pause on
 * hover / keyboard focus / off-screen / hidden tab / drag, prev-next buttons,
 * thumbnail picker, keyboard (← → Home End Space), mouse + touch swipe,
 * polite slide announcer and full reduced-motion support (starts paused).
 */
const TOUR_INTERVAL = 6000;

export function initCarousel() {
  const doc = document;
  const isEn = () => document.documentElement.lang === 'en';
  const tourSection = $('.tour');
  const carousel = $('#ojitexCarousel');
  if (!tourSection || !carousel) return { dispose() {} };

  const tourViewport = $('#tourViewport', carousel);
  const tourSlides = $$('.tour-slide', carousel);
  const tourThumbs = $$('.tour-thumb', carousel);
  const tourDock = $('#tourDock', carousel);
  const tourPrev = $('#tourPrev', carousel);
  const tourNext = $('#tourNext', carousel);
  const tourToggle = $('#tourToggle', carousel);
  const tourCurrent = $('#tourCurrent', carousel);
  const tourStatusText = $('#tourStatusText');
  const tourAnnouncer = $('#tourAnnouncer');
  const tourTotal = tourSlides.length;
  let tourIndex = 0;

  /* wantPlay is the user's intent; the remaining flags pause playback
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

  let supportsFocusVisible = true;
  try { doc.createElement('div').matches(':focus-visible'); } catch { supportsFocusVisible = false; }

  const controller = new AbortController();
  const { signal } = controller;
  let tourObserver = null;

  const pad2 = (n) => (n < 10 ? '0' : '') + n;

  function isRunning() {
    return wantPlay && !hoverPaused && !focusPaused && inView && !doc.hidden;
  }

  function activeSlideTitle() {
    const heading = tourSlides[tourIndex] ? $('h3', tourSlides[tourIndex]) : null;
    return heading ? heading.textContent.trim() : '';
  }

  function keepThumbVisible() {
    const active = tourThumbs[tourIndex];
    if (!active || !tourDock) return;
    if (tourDock.scrollWidth <= tourDock.clientWidth + 2) return;
    let left = active.offsetLeft - (tourDock.clientWidth - active.offsetWidth) / 2;
    left = Math.max(0, Math.min(left, tourDock.scrollWidth - tourDock.clientWidth));
    if (typeof tourDock.scrollTo === 'function') tourDock.scrollTo({ left, behavior: motionBehavior() });
    else tourDock.scrollLeft = left;
  }

  function paintProgress() {
    const bar = tourThumbs[tourIndex] ? $('.tour-thumb__bar i', tourThumbs[tourIndex]) : null;
    if (bar) bar.style.transform = 'scaleX(' + (Math.round(progress * 1000) / 1000) + ')';
  }

  function goTo(next, silent) {
    if (!tourTotal) return;
    tourIndex = ((next % tourTotal) + tourTotal) % tourTotal;
    tourSlides.forEach((slide, i) => {
      const active = i === tourIndex;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      slide.style.transform = '';
    });
    tourThumbs.forEach((thumb, i) => {
      const active = i === tourIndex;
      thumb.classList.toggle('is-active', active);
      if (active) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
      const bar = $('.tour-thumb__bar i', thumb);
      if (bar) bar.style.transform = 'scaleX(0)';
    });
    if (tourCurrent) tourCurrent.textContent = pad2(tourIndex + 1);
    progress = 0;
    paintProgress();
    keepThumbVisible();
    if (!silent && tourAnnouncer) {
      tourAnnouncer.textContent = 'Ảnh ' + (tourIndex + 1) + ' trên ' + tourTotal + ': ' + activeSlideTitle();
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
    progress += delta / TOUR_INTERVAL;
    if (progress >= 1) {
      goTo(tourIndex + 1, true);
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
    carousel.classList.toggle('is-paused', !wantPlay);
    tourSection.classList.toggle('is-tour-paused', !running);
    if (tourToggle) {
      const label = wantPlay ? (isEn() ? 'Pause auto slideshow' : 'T\u1EA1m d\u1EEBng t\u1EF1 \u0111\u1ED9ng tr\u00ECnh chi\u1EBFu') : (isEn() ? 'Resume auto slideshow' : 'Ti\u1EBFp t\u1EE5c t\u1EF1 \u0111\u1ED9ng tr\u00ECnh chi\u1EBFu');
      tourToggle.setAttribute('aria-label', label);
      tourToggle.setAttribute('title', label);
    }
    if (tourStatusText) {
      if (!wantPlay) tourStatusText.textContent = isEn() ? 'Paused \u00B7 Press play to continue' : '\u0110\u00E3 t\u1EA1m d\u1EEBng \u00B7 Nh\u1EA5n ph\u00E1t \u0111\u1EC3 xem ti\u1EBFp';
      else if (running) tourStatusText.textContent = isEn() ? 'Auto-playing \u00B7 6s / slide' : '\u0110ang t\u1EF1 \u0111\u1ED9ng tr\u00ECnh chi\u1EBFu \u00B7 6 gi\u00E2y / \u1EA3nh';
      else if (!inView || doc.hidden) tourStatusText.textContent = isEn() ? 'Ready to play \u00B7 6s / slide' : 'S\u1EB5n s\u00E0ng tr\u00ECnh chi\u1EBFu \u00B7 6 gi\u00E2y / \u1EA3nh';
      else tourStatusText.textContent = isEn() ? 'Paused while interacting \u00B7 Resumes when you leave' : 'T\u1EA1m d\u1EEBng khi t\u01B0\u01A1ng t\u00E1c \u00B7 T\u1EF1 ch\u1EA1y l\u1EA1i khi r\u1EDDi kh\u1ECFi \u1EA3nh';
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

  if (tourPrev) tourPrev.addEventListener('click', () => goTo(tourIndex - 1), { signal });
  if (tourNext) tourNext.addEventListener('click', () => goTo(tourIndex + 1), { signal });
  if (tourToggle) tourToggle.addEventListener('click', () => setWantPlay(!wantPlay), { signal });
  tourThumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => goTo(i), { signal });
  });

  carousel.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (key === 'ArrowLeft') {
      event.preventDefault();
      goTo(tourIndex - 1);
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      goTo(tourIndex + 1);
    } else if (key === 'Home' && event.target === carousel) {
      event.preventDefault();
      goTo(0);
    } else if (key === 'End' && event.target === carousel) {
      event.preventDefault();
      goTo(tourTotal - 1);
    } else if ((key === ' ' || key === 'Spacebar') && event.target === carousel) {
      event.preventDefault();
      setWantPlay(!wantPlay);
    }
  }, { signal });

  /* ---------- Swipe / drag on the stage ---------- */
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
      if (tourSlides[tourIndex]) tourSlides[tourIndex].style.transform = '';
      dragging = false;
      if (tourViewport) tourViewport.classList.remove('is-dragging');
      if (!cancelled) {
        const far = Math.abs(dx) >= 48;
        const flick = Math.abs(dx) >= 18 && (Math.abs(dx) / elapsed) > 0.35;
        if (far || flick) goTo(tourIndex + (dx < 0 ? 1 : -1));
      }
      sync();
    }
    dragId = null;
    dragLock = null;
    dragDx = 0;
  }

  if (tourViewport) {
    tourViewport.addEventListener('dragstart', (event) => event.preventDefault(), { signal });

    tourViewport.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragId = event.pointerId;
      dragLock = null;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      dragDx = 0;
      dragStartTime = Date.now();
    }, { signal });

    tourViewport.addEventListener('pointermove', (event) => {
      if (dragId !== event.pointerId) return;
      const dx = event.clientX - dragStartX;
      const dy = event.clientY - dragStartY;
      if (dragLock === null) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        dragLock = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        if (dragLock === 'x') {
          dragging = true;
          tourViewport.classList.add('is-dragging');
          /* Touch/pen already have implicit pointer capture; overriding it
             makes Chrome drop the capture mid-gesture. Only the mouse
             needs an explicit capture to keep receiving moves outside. */
          if (event.pointerType === 'mouse') {
            try { tourViewport.setPointerCapture(event.pointerId); } catch { /* ignore */ }
          }
        }
      }
      if (dragLock !== 'x') return;
      dragDx = dx;
      if (event.cancelable) event.preventDefault();
      const slide = tourSlides[tourIndex];
      if (slide) {
        const shift = Math.max(-120, Math.min(120, dx * 0.3));
        slide.style.transform = 'translate3d(' + shift.toFixed(1) + 'px, 0, 0)';
      }
    }, { signal });

    tourViewport.addEventListener('pointerup', (event) => endDrag(event, false), { signal });
    tourViewport.addEventListener('pointercancel', (event) => endDrag(event, true), { signal });
    tourViewport.addEventListener('lostpointercapture', () => {
      if (dragging) endDrag(null, true);
    }, { signal });
  }

  doc.addEventListener('visibilitychange', () => sync(), { signal });

  /* Only rotate while the carousel is meaningfully on screen. */
  if ('IntersectionObserver' in window) {
    tourObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        sync();
      });
    }, { threshold: [0, 0.25, 0.5] });
    tourObserver.observe(carousel);
  }

  goTo(0, true);
  sync();

  return {
    goTo,
    dispose() {
      controller.abort();
      stopLoop();
      if (tourObserver) tourObserver.disconnect();
    }
  };
}
