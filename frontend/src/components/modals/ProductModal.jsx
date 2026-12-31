import { pageHref } from '../../lib/routes.js';
import { useLang } from '../../i18n/index.jsx';

/**
 * Modal chi tiet san pham; noi dung do features/catalog.js nap theo key.
 */
export function ProductModal({ standalone = false }) {
  const { lang } = useLang();
  const en = lang === 'en';
  return (
  <div className="modal" id="productModal" aria-hidden="true">
    <div className="modal__backdrop" data-modal-close=""></div>
    <div className="modal__dialog modal__dialog--product" role="dialog" aria-modal="true" aria-labelledby="pmTitle" tabIndex={-1}>
      <button className="modal__close" type="button" data-modal-close="" aria-label={en ? 'Close product details' : 'Đóng chi tiết sản phẩm'}><svg className="icon"><use href="#i-close" /></svg></button>
      <div className="pm__media">
        <span className="pm__cat" id="pmCat">{en ? 'Carton box' : 'Thùng carton'}</span>
        <img id="pmImg" src="/assets/images/product-rsc.webp" alt="" width="720" height="480" />
        <span className="pm__badge"><svg className="icon"><use href="#i-leaf" /></svg> {en ? 'Custom-designed' : 'Thiết kế theo yêu cầu'}</span>
      </div>
      <div className="pm__content modal__scroll" tabIndex={0} role="region" aria-label={en ? 'Product details' : 'Chi tiết sản phẩm'}>
        <span className="modal__kicker">{en ? 'Ojitex solution' : 'Giải pháp Ojitex'}</span>
        <h3 id="pmTitle">{en ? 'RSC Carton Box' : 'Thùng carton RSC'}</h3>
        <p className="pm__desc" id="pmDesc"></p>
        <div className="pm__block">
          <h4>{en ? 'Highlights' : 'Điểm nổi bật'}</h4>
          <ul className="pm__points" id="pmPoints"></ul>
        </div>
        <div className="pm__block">
          <h4>{en ? 'Typical applications' : 'Ứng dụng tiêu biểu'}</h4>
          <div className="chip-row" id="pmApps"></div>
        </div>
        <div className="pm__actions">
          <button className="btn btn--ink btn--lg" type="button" id="pmQuote">{en ? 'Request a quote' : 'Yêu cầu báo giá'} <span className="btn__orb"><svg className="icon"><use href="#i-arrow" /></svg></span></button>
          <a className="btn btn--ghost" href={pageHref('#lien-he', standalone)} data-modal-close="">{en ? 'Contact for advice' : 'Liên hệ tư vấn'}</a>
        </div>
      </div>
    </div>
  </div>
  );
}
