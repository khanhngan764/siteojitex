/**
 * Small DOM helpers shared by the imperative behaviour modules.
 * Selectors mirror the ids / classes rendered by the React components.
 */
export function $(selector, context = document) {
  return context.querySelector(selector);
}

export function $$(selector, context = document) {
  return Array.from(context.querySelectorAll(selector));
}

/** Every visible, tabbable element inside `container` (same filter as the original site). */
export function focusableIn(container) {
  if (!container) return [];
  return $$(
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    container
  ).filter((el) => {
    if (el.hidden || el.closest('[hidden]')) return false;
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  });
}

/** Keeps Tab / Shift+Tab cycling inside `container` while a dialog is open. */
export function trapFocus(event, container) {
  const items = focusableIn(container);
  if (!items.length) {
    event.preventDefault();
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  const current = document.activeElement;
  if (event.shiftKey) {
    if (current === first || current === container || !container.contains(current)) {
      event.preventDefault();
      last.focus();
    }
  } else if (current === last || !container.contains(current)) {
    event.preventDefault();
    first.focus();
  }
}
