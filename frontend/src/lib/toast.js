/**
 * Global toast (#toast). The toast markup is rendered once by <Toast />.
 * Auto-hides after 3.4s; `type === 'error'` switches the colour and icon.
 */
const TOAST_DURATION = 3400;
let toastTimer = 0;

export function showToast(message, type) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  if (!toast || !toastMsg) return;
  const isError = type === 'error';
  window.clearTimeout(toastTimer);
  toastMsg.textContent = message;
  toast.classList.toggle('is-error', isError);
  const iconUse = toast.querySelector('.toast__icon use');
  if (iconUse) iconUse.setAttribute('href', isError ? '#i-close' : '#i-check');
  toast.classList.add('is-visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), TOAST_DURATION);
}
