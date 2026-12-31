/**
 * Toast thong bao dung chung (#toast).
 */
export function Toast() {
  return (
  <div className="toast" id="toast" role="status" aria-live="polite">
    <span className="toast__icon"><svg className="icon"><use href="#i-check" /></svg></span>
    <span id="toastMsg">Đã sao chép</span>
  </div>
  );
}
