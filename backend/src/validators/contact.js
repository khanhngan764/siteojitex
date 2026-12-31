/**
 * Server-side mirror of the contact form rules. The API never trusts the client,
 * even though the frontend already validates before sending.
 */
export const CONTACT_NEEDS = [
  'Báo giá sản phẩm',
  'Tư vấn thiết kế bao bì',
  'Hợp tác cung ứng',
  'Tuyển dụng',
  'Khác'
];

const str = (value) => (typeof value === 'string' ? value.trim() : '');

export function validateContact(body = {}) {
  const data = {
    name: str(body.name),
    company: str(body.company),
    email: str(body.email),
    phone: str(body.phone),
    need: str(body.need),
    message: str(body.message),
    consent: body.consent === true
  };
  const errors = {};

  if (!data.name) errors.name = 'Vui lòng nhập họ và tên của bạn.';
  else if (data.name.length < 2) errors.name = 'Họ và tên cần ít nhất 2 ký tự.';

  if (!data.email) errors.email = 'Vui lòng nhập email để Ojitex phản hồi.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
    errors.email = 'Email chưa đúng định dạng. Ví dụ: ban@congty.vn';
  }

  if (data.phone) {
    const digits = data.phone.replace(/\D/g, '');
    const allowed = /^[0-9+\s().-]+$/.test(data.phone);
    if (!allowed || digits.length < 9 || digits.length > 12) {
      errors.phone = 'Số điện thoại chưa hợp lệ (9–12 chữ số).';
    }
  }

  if (!data.need) errors.need = 'Vui lòng chọn nhu cầu tư vấn.';

  if (!data.message) errors.message = 'Vui lòng chia sẻ nội dung bạn cần tư vấn.';
  else if (data.message.length < 10) {
    errors.message = 'Lời nhắn cần ít nhất 10 ký tự để Ojitex tư vấn chính xác.';
  }

  if (!data.consent) errors.consent = 'Vui lòng đồng ý để Ojitex có thể liên hệ với bạn.';

  return { data, errors, valid: Object.keys(errors).length === 0 };
}
