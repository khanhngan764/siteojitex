import { useLang } from '../../i18n/index.jsx';

/**
 * Contact section (#lien-he).
 *
 * - Full (`/lien-he`, default): contact details + the complete consultation
 *   form (simulated POST /api/contact) and success panel.
 * - Band (`band`, home page): a compact call-to-action strip with hotline,
 *   email and one button that opens `/lien-he`; the form lives only on the
 *   contact page.
 */
export function Contact({ band = false }) {
  const { lang } = useLang();
  const en = lang === 'en';

  if (band) {
    return (
      <section className="section section--dark contact contact--band" id="lien-he" aria-labelledby="contact-title">
        <div className="contact__deco" aria-hidden="true">
          <span className="contact__glow"></span>
          <svg className="contact__corr" viewBox="0 0 520 220" fill="none">
            <path d="M2 22c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 50c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 78c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 106c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 134c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 162c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 190c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="container contact__band-grid">
          <div className="contact__band-copy" data-reveal="">
            <div className="section-head section-head--left section-head--onDark" data-reveal="">
              <span className="kicker kicker--lime"><span className="kicker__num">05</span> {en ? 'Contact' : 'Liên hệ'}</span>
              <h2 className="section-title" id="contact-title">{en ? <>Build the right <em>packaging</em> solution with Ojitex.</> : <>Cùng Ojitex <em>kiến tạo</em> giải pháp bao bì cho bạn.</>}</h2>
            </div>
            <p className="contact__band-lead">{en
              ? 'Tell us about your product and packaging needs — our consultants will reply within 24 business hours.'
              : 'Hãy chia sẻ về sản phẩm và nhu cầu của bạn — đội ngũ tư vấn Ojitex sẽ phản hồi trong vòng 24 giờ làm việc.'}</p>
          </div>

          <div className="contact__band-side" data-reveal="" style={{ '--delay': '.08s' }}>
            <div className="contact-methods contact__band-methods" data-reveal="">
              <a className="contact-method" href="tel:02513835800">
                <span className="contact-method__icon"><svg className="icon"><use href="#i-phone" /></svg></span>
                <span className="contact-method__text"><small>{en ? 'Consultation hotline' : 'Hotline tư vấn'}</small><strong>02513 835 800</strong></span>
                <svg className="icon contact-method__arrow"><use href="#i-arrow-up-right" /></svg>
              </a>
              <a className="contact-method" href="mailto:info@ojitex.com.vn">
                <span className="contact-method__icon"><svg className="icon"><use href="#i-mail" /></svg></span>
                <span className="contact-method__text"><small>Email</small><strong>info@ojitex.com.vn</strong></span>
                <svg className="icon contact-method__arrow"><use href="#i-arrow-up-right" /></svg>
              </a>
            </div>
            <div className="contact__band-actions">
              <a className="btn btn--lime" href="/lien-he">{en ? 'Send a consultation request' : 'Gửi yêu cầu tư vấn'} <span className="btn__orb btn__orb--ink"><svg className="icon"><use href="#i-arrow" /></svg></span></a>
              <p className="contact__band-note"><svg className="icon"><use href="#i-clock" /></svg> {en ? 'Response within 24 business hours · Free consultation' : 'Phản hồi trong 24 giờ làm việc · Tư vấn miễn phí'}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section section--dark contact" id="lien-he" aria-labelledby="contact-title">
      <div className="contact__deco" aria-hidden="true">
        <span className="contact__glow"></span>
        <svg className="contact__corr" viewBox="0 0 520 220" fill="none">
          <path d="M2 22c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 50c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 78c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 106c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 134c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 162c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 190c43-32 86 32 129 0s86 32 129 0 86 32 129 0 86 32 129 0" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="container contact__grid">
        <div className="contact__info">
          <div className="section-head section-head--left section-head--onDark" data-reveal="">
            <span className="kicker kicker--lime"><span className="kicker__num">05</span> {en ? 'Contact' : 'Liên hệ'}</span>
            <h2 className="section-title" id="contact-title">{en ? <>Build the right <em>packaging</em><br />solution with Ojitex.</> : <>Cùng Ojitex <em>kiến tạo</em><br />giải pháp bao bì cho bạn.</>}</h2>
          </div>
          <p className="contact__lead" data-reveal="">{en ? 'Tell us about your product and packaging needs. The Ojitex consulting team will support you from design ideas and technical optimization to delivery.' : 'Hãy chia sẻ về sản phẩm và nhu cầu của bạn. Đội ngũ tư vấn Ojitex sẽ đồng hành từ ý tưởng thiết kế, tối ưu kỹ thuật đến khi sản phẩm đến tay khách hàng.'}</p>

          <div className="contact-methods" data-reveal="">
            <a className="contact-method" href="tel:02513835800">
              <span className="contact-method__icon"><svg className="icon"><use href="#i-phone" /></svg></span>
              <span className="contact-method__text"><small>{en ? 'Consultation hotline' : 'Hotline tư vấn'}</small><strong>02513 835 800</strong></span>
              <svg className="icon contact-method__arrow"><use href="#i-arrow-up-right" /></svg>
            </a>
            <a className="contact-method" href="mailto:info@ojitex.com.vn">
              <span className="contact-method__icon"><svg className="icon"><use href="#i-mail" /></svg></span>
              <span className="contact-method__text"><small>Email</small><strong>info@ojitex.com.vn</strong></span>
              <svg className="icon contact-method__arrow"><use href="#i-arrow-up-right" /></svg>
            </a>
            <a className="contact-method" href="https://www.google.com/maps/search/?api=1&amp;query=Ojitex%20Vietnam%20Bien%20Hoa%20II" target="_blank" rel="noopener">
              <span className="contact-method__icon"><svg className="icon"><use href="#i-pin" /></svg></span>
              <span className="contact-method__text"><small>{en ? 'Head office' : 'Trụ sở chính'}</small><strong>{en ? 'No. 12, Road 9A, Bien Hoa II IP, Tran Bien Ward, Dong Nai, Vietnam' : 'Số 12, Đường 9A, KCN Biên Hòa II, P. Trấn Biên, TP. Đồng Nai'}</strong></span>
              <svg className="icon contact-method__arrow"><use href="#i-arrow-up-right" /></svg>
            </a>
          </div>

          <div className="contact__trust" data-reveal="">
            <div className="contact__trust-icons" aria-hidden="true">
              <span><svg className="icon"><use href="#i-shield" /></svg></span>
              <span><svg className="icon"><use href="#i-recycle" /></svg></span>
              <span><svg className="icon"><use href="#i-leaf" /></svg></span>
            </div>
            <p><strong>{en ? 'Response within 24 business hours' : 'Phản hồi trong 24 giờ làm việc'}</strong><br />{en ? 'Free consultation · Quote on request · On-site technical support' : 'Tư vấn miễn phí · Báo giá theo yêu cầu · Hỗ trợ kỹ thuật tận nơi'}</p>
          </div>
        </div>

        <div className="contact__form-wrap" data-reveal="" style={{ '--delay': '.08s' }}>
          <form className="contact-form" id="contactForm" noValidate>
            <div className="contact-form__head">
              <h3>{en ? 'Send a consultation request' : 'Gửi yêu cầu tư vấn'}</h3>
              <p>{en ? 'Fill in the form below and we will contact you as soon as possible.' : 'Điền thông tin bên dưới, chúng tôi sẽ liên hệ với bạn sớm nhất.'}</p>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="cfName">{en ? 'Full name' : 'Họ và tên'} <span>*</span></label>
                <input id="cfName" name="name" type="text" placeholder={en ? 'Nguyen Van An' : 'Nguyễn Văn An'} autoComplete="name" required aria-describedby="errName" />
                <span className="field-error" id="errName"></span>
              </div>
              <div className="field">
                <label htmlFor="cfCompany">{en ? 'Company' : 'Công ty'}</label>
                <input id="cfCompany" name="company" type="text" placeholder={en ? 'Company name' : 'Tên doanh nghiệp'} autoComplete="organization" />
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="cfEmail">Email <span>*</span></label>
                <input id="cfEmail" name="email" type="email" placeholder="ban@congty.vn" autoComplete="email" required aria-describedby="errEmail" />
                <span className="field-error" id="errEmail"></span>
              </div>
              <div className="field">
                <label htmlFor="cfPhone">{en ? 'Phone number' : 'Số điện thoại'}</label>
                <input id="cfPhone" name="phone" type="tel" placeholder="09xx xxx xxx" autoComplete="tel" inputMode="tel" aria-describedby="errPhone" />
                <span className="field-error" id="errPhone"></span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="cfNeed">{en ? 'Your need' : 'Nhu cầu của bạn'} <span>*</span></label>
              <div className="select-wrap">
                <select id="cfNeed" name="need" required aria-describedby="errNeed">
                  <option value="">{en ? 'Select a need' : 'Chọn nhu cầu tư vấn'}</option>
                  <option value="Báo giá sản phẩm">{en ? 'Product quotation' : 'Báo giá sản phẩm'}</option>
                  <option value="Tư vấn thiết kế bao bì">{en ? 'Packaging design consultation' : 'Tư vấn thiết kế bao bì'}</option>
                  <option value="Hợp tác cung ứng">{en ? 'Supply partnership' : 'Hợp tác cung ứng'}</option>
                  <option value="Tuyển dụng">{en ? 'Recruitment' : 'Tuyển dụng'}</option>
                  <option value="Khác">{en ? 'Other' : 'Nhu cầu khác'}</option>
                </select>
                <svg className="icon"><use href="#i-chevron-down" /></svg>
              </div>
              <span className="field-error" id="errNeed"></span>
            </div>

            <div className="field">
              <label htmlFor="cfMessage">{en ? 'Message' : 'Lời nhắn'} <span>*</span></label>
              <textarea id="cfMessage" name="message" rows="4" placeholder={en ? 'Describe product, size, expected quantity...' : 'Mô tả sản phẩm, kích thước, số lượng dự kiến...'} required aria-describedby="errMessage"></textarea>
              <span className="field-error" id="errMessage"></span>
            </div>

            <label className="checkbox">
              <input type="checkbox" id="cfConsent" defaultChecked />
              <span className="checkbox__box"><svg className="icon"><use href="#i-check" /></svg></span>
              <span className="checkbox__text">{en ? 'I agree to be contacted by Ojitex via phone or email.' : 'Tôi đồng ý được Ojitex liên hệ qua điện thoại hoặc email.'}</span>
            </label>
            <span className="field-error" id="errConsent"></span>

            <button className="btn btn--ink btn--lg btn--block" type="submit">{en ? 'Send request' : 'Gửi yêu cầu tư vấn'} <span className="btn__orb"><svg className="icon"><use href="#i-send" /></svg></span></button>
            <p className="form-note"><svg className="icon"><use href="#i-lock" /></svg> {en ? 'Your information is kept confidential and used for consultation only.' : 'Thông tin của bạn được bảo mật và chỉ dùng để tư vấn.'}</p>
          </form>

          <div className="form-success" id="formSuccess" role="status" aria-live="polite" hidden>
            <span className="form-success__icon"><svg className="icon"><use href="#i-check" /></svg></span>
            <span className="form-success__kicker">{en ? 'Request sent' : 'Đã gửi yêu cầu'}</span>
            <h3>{en ? <>Thank you <span id="successName">!</span>!</> : <>Cảm ơn <span id="successName">bạn</span>!</>}</h3>
            <p>{en ? <>Your request has been recorded. The Ojitex team will contact you within <strong>24 business hours</strong>.</> : <>Yêu cầu của bạn đã được ghi nhận. Đội ngũ Ojitex sẽ liên hệ trong vòng <strong>24 giờ làm việc</strong>.</>}</p>
            <div className="form-success__summary">
              <div><small>{en ? 'Need' : 'Nhu cầu'}</small><strong id="successNeed">—</strong></div>
              <div><small>{en ? 'Reply email' : 'Email phản hồi'}</small><strong id="successEmail">—</strong></div>
            </div>
            <button className="btn btn--outline" type="button" id="resetForm">{en ? 'Send another request' : 'Gửi yêu cầu khác'} <svg className="icon"><use href="#i-arrow" /></svg></button>
          </div>
        </div>
      </div>
    </section>
  );
}
