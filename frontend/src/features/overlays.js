import { $, $$, trapFocus } from '../lib/dom.js';
import { REDUCE_MOTION } from '../lib/motion.js';

/**
 * Modal dialogs + mobile navigation drawer.
 *
 * Both share one body scroll lock (`body.no-scroll`) and one Escape / Tab
 * handler. All open/close state lives in classes / aria attributes so the
 * CSS transitions, focus trap and tests keep working exactly as before.
 */
export function initOverlays() {
  const doc = document;
  const menu = $('#mobileMenu');
  const menuToggle = $('#menuToggle');
  let activeModal = null;
  let lastFocused = null;
  let menuFocusTimer = 0;

  function updateBodyLock() {
    const menuOpen = !!(menu && menu.classList.contains('is-open'));
    doc.body.classList.toggle('no-scroll', !!activeModal || menuOpen);
  }

  function setMenu(open, restoreFocus) {
    if (!menu || !menuToggle) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    updateBodyLock();
    window.clearTimeout(menuFocusTimer);
    if (open) {
      menuFocusTimer = window.setTimeout(() => {
        const closeBtn = $('.icon-btn', menu);
        if (closeBtn && menu.classList.contains('is-open')) closeBtn.focus({ preventScroll: true });
      }, REDUCE_MOTION ? 0 : 260);
    } else if (restoreFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  }

  function openModal(modal, trigger) {
    if (!modal) return;
    if (menu && menu.classList.contains('is-open')) setMenu(false, false);
    if (activeModal && activeModal !== modal) closeModal(activeModal, false);
    lastFocused = trigger || doc.activeElement;
    activeModal = modal;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    updateBodyLock();
    const dialog = $('.modal__dialog', modal);
    if (dialog) {
      /* The dialog shell no longer scrolls: reset and focus its scrollable
         region so wheel, touch, PageUp/PageDown and arrows work immediately. */
      const scrollRegion = $('.modal__scroll', dialog) || dialog;
      dialog.scrollTop = 0;
      if (scrollRegion !== dialog) scrollRegion.scrollTop = 0;
      scrollRegion.focus({ preventScroll: true });
      /* Verify after paint too, in case the click or a smooth scroll pulled
         focus back to the trigger. */
      const ensureDialogFocus = () => {
        if (activeModal !== modal || !dialog.isConnected) return;
        if (!dialog.contains(doc.activeElement)) scrollRegion.focus({ preventScroll: true });
      };
      window.setTimeout(ensureDialogFocus, REDUCE_MOTION ? 0 : 60);
      window.setTimeout(ensureDialogFocus, REDUCE_MOTION ? 0 : 340);
    }
  }

  function closeModal(modal, restoreFocus) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (activeModal === modal) {
      activeModal = null;
      updateBodyLock();
      if (restoreFocus !== false && lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus({ preventScroll: true });
      }
    }
  }

  const controller = new AbortController();
  const { signal } = controller;

  if (menu && menuToggle) {
    menuToggle.addEventListener('click', () => {
      setMenu(!menu.classList.contains('is-open'), false);
    }, { signal });
    menu.addEventListener('click', (event) => {
      const closer = event.target.closest('[data-menu-close]');
      if (!closer) return;
      const isAnchorLink = closer.tagName === 'A' && closer.getAttribute('href');
      setMenu(false, !isAnchorLink);
    }, { signal });
  }

  $$('.modal').forEach((modal) => {
    modal.addEventListener('click', (event) => {
      const closer = event.target.closest('[data-modal-close]');
      if (!closer) return;
      const isAnchorLink = closer.tagName === 'A' && closer.getAttribute('href');
      closeModal(modal, !isAnchorLink);
    }, { signal });
  });

  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' || event.key === 'Esc') {
      if (activeModal) {
        closeModal(activeModal, true);
        return;
      }
      if (menu && menu.classList.contains('is-open')) {
        setMenu(false, true);
        return;
      }
    }
    if (event.key === 'Tab') {
      if (activeModal) {
        trapFocus(event, $('.modal__dialog', activeModal) || activeModal);
      } else if (menu && menu.classList.contains('is-open')) {
        trapFocus(event, $('.mobile-menu__panel', menu) || menu);
      }
    }
  }, { signal });

  $$('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const target = doc.getElementById(trigger.getAttribute('data-open-modal'));
      if (target && target.classList.contains('modal')) openModal(target, trigger);
    }, { signal });
  });

  return {
    openModal,
    closeModal,
    setMenu,
    dispose() {
      controller.abort();
      window.clearTimeout(menuFocusTimer);
      /* The menu and modals live in the persistent chrome now: when a page
         unmounts (route change) close anything still open and unlock scroll. */
      if (activeModal) {
        activeModal.classList.remove('is-open');
        activeModal.setAttribute('aria-hidden', 'true');
        activeModal = null;
      }
      if (menu && menu.classList.contains('is-open')) setMenu(false, false);
      lastFocused = null;
      updateBodyLock();
    }
  };
}
