import { $ } from '../lib/dom.js';
import { REDUCE_MOTION, motionBehavior } from '../lib/motion.js';
import { navigate, replaceUrl } from '../lib/router.js';
import { showToast } from '../lib/toast.js';

/**
 * Contact form — client-side validation + simulated submission.
 *
 * The form sends a real POST /api/contact request to the Express backend,
 * which validates again and stores the request in memory. No email or CRM is
 * contacted; the UI still waits ~780ms (120ms with reduced motion) so the
 * loading state and success panel behave like a real submission.
 */
const VALIDATION_KEYS = ['name', 'email', 'phone', 'need', 'message', 'consent'];
const PHONE_PATTERN = /^[0-9+\s().-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initContact({ products, overlays, sendContact }) {
  const contactForm = $('#contactForm');
  const formSuccess = $('#formSuccess');
  const productModal = $('#productModal');
  const pmQuote = $('#pmQuote');
  const resetFormBtn = $('#resetForm');
  const productByKey = new Map(products.map((product) => [product.key, product]));

  const fields = {
    name: $('#cfName'),
    company: $('#cfCompany'),
    email: $('#cfEmail'),
    phone: $('#cfPhone'),
    need: $('#cfNeed'),
    message: $('#cfMessage'),
    consent: $('#cfConsent')
  };
  const errorEls = {
    name: $('#errName'),
    email: $('#errEmail'),
    phone: $('#errPhone'),
    need: $('#errNeed'),
    message: $('#errMessage'),
    consent: $('#errConsent')
  };
  const submitBtn = contactForm ? $('button[type="submit"]', contactForm) : null;
  const submitOriginalHTML = submitBtn ? submitBtn.innerHTML : '';
  const CONTACT_PATH = '/lien-he';
  const quoteMessage = (title) =>
    'Kính gửi Ojitex, tôi muốn nhận báo giá cho giải pháp "' + title +
    '". Vui lòng tư vấn thêm về quy cách, số lượng và thời gian giao hàng.';

  let submitTimer = 0;
  let submission = 0;
  const isEn = () => document.documentElement.lang === 'en';
  const controller = new AbortController();
  const { signal } = controller;

  /* ------------------------------------------------------------------ */
  /*  Validators — messages are part of the delivered copy.              */
  /* ------------------------------------------------------------------ */
  const validators = {
    name() {
      const value = fields.name ? fields.name.value.trim() : '';
      if (!value) return isEn() ? 'Please enter your full name.' : 'Vui lòng nhập họ và tên của bạn.';
      if (value.length < 2) return isEn() ? 'Full name must be at least 2 characters.' : 'Họ và tên cần ít nhất 2 ký tự.';
      return '';
    },
    email() {
      const value = fields.email ? fields.email.value.trim() : '';
      if (!value) return isEn() ? 'Please enter your email so Ojitex can respond.' : 'Vui lòng nhập email để Ojitex phản hồi.';
      return EMAIL_PATTERN.test(value) ? '' : 'Email chưa đúng định dạng. Ví dụ: ban@congty.vn';
    },
    phone() {
      const value = fields.phone ? fields.phone.value.trim() : '';
      if (!value) return '';
      const digits = value.replace(/\D/g, '');
      const allowed = PHONE_PATTERN.test(value);
      return allowed && digits.length >= 9 && digits.length <= 12 ? '' : 'Số điện thoại chưa hợp lệ (9–12 chữ số).';
    },
    need() {
      return fields.need && fields.need.value ? '' : (isEn() ? 'Please select your consultation need.' : 'Vui lòng chọn nhu cầu tư vấn.');
    },
    message() {
      const value = fields.message ? fields.message.value.trim() : '';
      if (!value) return isEn() ? 'Please share what you need advice on.' : 'Vui lòng chia sẻ nội dung bạn cần tư vấn.';
      if (value.length < 10) return 'Lời nhắn cần ít nhất 10 ký tự để Ojitex tư vấn chính xác.';
      return '';
    },
    consent() {
      return fields.consent && fields.consent.checked ? '' : (isEn() ? 'Please agree so Ojitex can contact you.' : 'Vui lòng đồng ý để Ojitex có thể liên hệ với bạn.');
    }
  };

  function setFieldError(key, message) {
    const control = fields[key];
    const errorEl = errorEls[key];
    if (!control || !errorEl) return;
    errorEl.textContent = message || '';
    const fieldWrap = control.closest('.field');
    const checkWrap = control.closest('.checkbox');
    if (message) {
      control.setAttribute('aria-invalid', 'true');
      if (fieldWrap) fieldWrap.classList.add('has-error');
      if (checkWrap) checkWrap.classList.add('is-error');
    } else {
      control.removeAttribute('aria-invalid');
      if (fieldWrap) fieldWrap.classList.remove('has-error');
      if (checkWrap) checkWrap.classList.remove('is-error');
    }
  }

  function clearAllErrors() {
    VALIDATION_KEYS.forEach((key) => setFieldError(key, ''));
  }

  function validateAll() {
    let firstKey = null;
    VALIDATION_KEYS.forEach((key) => {
      const message = validators[key]();
      setFieldError(key, message);
      if (message && !firstKey) firstKey = key;
    });
    if (firstKey) {
      const control = fields[firstKey];
      const wrap = control.closest('.field') || control.closest('.checkbox');
      if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ behavior: motionBehavior(), block: 'center' });
      window.setTimeout(() => control.focus({ preventScroll: true }), REDUCE_MOTION ? 0 : 260);
      showToast(isEn() ? 'Please check the highlighted fields.' : 'Vui lòng kiểm tra các trường được đánh dấu.', 'error');
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------ */
  /*  Form / success panel state                                         */
  /* ------------------------------------------------------------------ */
  function resetSubmitState() {
    if (!submitBtn) return;
    submitBtn.disabled = false;
    submitBtn.classList.remove('is-loading');
    submitBtn.innerHTML = submitOriginalHTML;
  }

  function showContactForm(clearFields) {
    if (!contactForm || !formSuccess) return;
    window.clearTimeout(submitTimer);
    submission += 1;
    if (clearFields) contactForm.reset();
    clearAllErrors();
    resetSubmitState();
    contactForm.hidden = false;
    formSuccess.hidden = true;
  }

  /** Fill the quote request for a product (shared by the modal button and `?quote=`). */
  function prefillQuote(product) {
    if (!product || !fields.need || !fields.message) return;
    fields.need.value = 'Báo giá sản phẩm';
    fields.message.value = quoteMessage(product.title);
    clearAllErrors();
  }

  function showSuccess(payload) {
    const parts = payload.name.split(/\s+/);
    const shortName = parts[parts.length - 1] || payload.name;
    $('#successName').textContent = shortName;
    $('#successNeed').textContent = payload.need;
    $('#successEmail').textContent = payload.email;
    contactForm.hidden = true;
    formSuccess.hidden = false;
    resetSubmitState();
    formSuccess.scrollIntoView({ behavior: motionBehavior(), block: 'center' });
    showToast('Yêu cầu tư vấn đã được ghi nhận. Ojitex sẽ sớm liên hệ!');
  }

  function showServerErrors(error) {
    resetSubmitState();
    if (error && error.status === 422 && error.errors) {
      VALIDATION_KEYS.forEach((key) => {
        const message = error.errors[key] || '';
        if (message) setFieldError(key, message);
        else if (fields[key].getAttribute('aria-invalid') === 'true') setFieldError(key, validators[key]());
      });
      showToast(isEn() ? 'Please check the highlighted fields.' : 'Vui lòng kiểm tra các trường được đánh dấu.', 'error');
      const firstKey = VALIDATION_KEYS.find((key) => error.errors[key]) || 'name';
      const control = fields[firstKey];
      window.setTimeout(() => control.focus({ preventScroll: true }), REDUCE_MOTION ? 0 : 260);
      return;
    }
    showToast('Chưa thể gửi yêu cầu. Vui lòng thử lại sau ít phút.', 'error');
  }

  /* ------------------------------------------------------------------ */
  /*  Events                                                             */
  /* ------------------------------------------------------------------ */
  if (contactForm && submitBtn) {
    VALIDATION_KEYS.forEach((key) => {
      const control = fields[key];
      if (!control) return;
      const revalidateIfNeeded = () => {
        const wrap = control.closest('.field') || control.closest('.checkbox');
        const hasError = wrap && (wrap.classList.contains('has-error') || wrap.classList.contains('is-error'));
        if (hasError) setFieldError(key, validators[key]());
      };
      control.addEventListener('input', revalidateIfNeeded, { signal });
      control.addEventListener('change', revalidateIfNeeded, { signal });
      control.addEventListener('blur', revalidateIfNeeded, { signal });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (submitBtn.disabled) return;
      if (!validateAll()) return;

      const payload = {
        name: fields.name.value.trim(),
        company: fields.company ? fields.company.value.trim() : '',
        email: fields.email.value.trim(),
        phone: fields.phone ? fields.phone.value.trim() : '',
        need: fields.need.value,
        message: fields.message.value.trim(),
        consent: !!(fields.consent && fields.consent.checked)
      };

      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      submitBtn.innerHTML = 'Đang gửi yêu cầu... <span class="btn__orb"><span class="spinner" aria-hidden="true"></span></span>';

      const runId = ++submission;
      const startedAt = performance.now();
      const minDelay = REDUCE_MOTION ? 120 : 780;

      /* POST /api/contact and keep the loading state for at least `minDelay`
         so quick local responses still read as a real send. */
      let request = null;
      let requestError = null;
      Promise.resolve()
        .then(() => sendContact(payload))
        .then((result) => { request = result; })
        .catch((error) => { requestError = error; })
        .then(() => {
          const wait = Math.max(0, minDelay - (performance.now() - startedAt));
          window.clearTimeout(submitTimer);
          submitTimer = window.setTimeout(() => {
            if (runId !== submission) return;
            if (requestError || !request) showServerErrors(requestError);
            else showSuccess(payload);
          }, wait);
        });
    }, { signal });
  }

  if (resetFormBtn) {
    resetFormBtn.addEventListener('click', () => {
      showContactForm(true);
      if (contactForm) contactForm.scrollIntoView({ behavior: motionBehavior(), block: 'center' });
      window.setTimeout(() => {
        if (fields.name) fields.name.focus({ preventScroll: true });
      }, REDUCE_MOTION ? 0 : 260);
    }, { signal });
  }

  /* Prefill a quote request from the product modal. */
  if (pmQuote && productModal) {
    pmQuote.addEventListener('click', () => {
      const key = productModal.getAttribute('data-product');
      const product = productByKey.get(key);
      overlays.closeModal(productModal, false);
      /* Standalone pages other than /lien-he do not render the form: carry the
         product over to the dedicated contact page, which prefills it on load. */
      if (!contactForm || !formSuccess) {
        const target = CONTACT_PATH + (product ? '?quote=' + encodeURIComponent(product.key) : '');
        if (!navigate(target)) window.location.assign(target);
        return;
      }
      showContactForm(false);
      if (product) prefillQuote(product);
      const contactSection = $('#lien-he');
      if (contactSection) contactSection.scrollIntoView({ behavior: motionBehavior(), block: 'start' });
      showToast(product ? `Đã điền sẵn yêu cầu báo giá: ${product.title}` : 'Đã chuyển đến form yêu cầu báo giá');
      window.setTimeout(() => {
        if (!fields.name || !fields.message) return;
        const target = fields.name.value.trim() ? fields.message : fields.name;
        target.focus({ preventScroll: true });
        if (target === fields.message && typeof target.setSelectionRange === 'function') {
          target.setSelectionRange(target.value.length, target.value.length);
        }
      }, REDUCE_MOTION ? 30 : 650);
    }, { signal });
  }

  /* `/lien-he?quote=<key>`: opened from a product modal on another page. */
  if (contactForm && formSuccess) {
    let quoteKey = null;
    try {
      quoteKey = new URLSearchParams(window.location.search).get('quote');
    } catch { /* very old browser: no query prefill */ }
    const quoted = quoteKey ? productByKey.get(quoteKey) : null;
    if (quoted) {
      prefillQuote(quoted);
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('quote');
        /* keep the router's history key / snapshot in sync with the cleaned URL */
        replaceUrl(url.pathname + url.search + url.hash);
      } catch { /* ignore */ }
      showToast(`Đã điền sẵn yêu cầu báo giá: ${quoted.title}`);
    }
  }

  /* Let the backend-injected errors reuse the client messages if the
     client ever gets out of sync with the server. */

  return {
    showContactForm,
    dispose() {
      controller.abort();
      window.clearTimeout(submitTimer);
    }
  };
}
