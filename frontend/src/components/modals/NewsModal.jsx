import { useLang } from '../../i18n/index.jsx';

/**
 * Modal đọc bài tin tức; nội dung do features/news.js nạp theo key.
 *
 * Modal mở ở dạng tóm tắt (meta, tiêu đề, sapo + đoạn trích ngắn). Nút
 * "Xem chi tiết" (#nmMore) mở toàn bộ bài viết (#nmFull: nhãn, thân bài đầy
 * đủ, nguồn) ngay trong modal để người dùng đọc trọn bài tại chỗ.
 */
export function NewsModal() {
  const { lang } = useLang();
  const en = lang === 'en';
  return (
  <div className="modal" id="newsModal" aria-hidden="true">
    <div className="modal__backdrop" data-modal-close=""></div>
    <div className="modal__dialog modal__dialog--article" role="dialog" aria-modal="true" aria-labelledby="nmTitle" tabIndex={-1}>
      <button className="modal__close modal__close--onImage" type="button" data-modal-close="" aria-label={en ? 'Close article' : 'Đóng bài viết'}><svg className="icon"><use href="#i-close" /></svg></button>
      <div className="nm__hero">
        <img id="nmImg" src="/assets/images/news-anniversary.webp" alt="" width="1600" height="1067" />
        <span className="nm__progress" aria-hidden="true"><i id="nmProgress"></i></span>
      </div>
      <div className="nm__content modal__scroll" id="nmContent" tabIndex={0} role="region" aria-label={en ? 'Article content' : 'Nội dung bài viết'}>
        <div className="nm__meta"><span className="news-tag" id="nmTag">{en ? 'Event' : 'Sự kiện'}</span><span className="news-date"><svg className="icon"><use href="#i-clock" /></svg> <span id="nmDate">15.11.2025</span></span><span className="nm__read" id="nmRead">{en ? '4 min read' : '4 phút đọc'}</span></div>
        <h3 id="nmTitle">{en ? '25th Anniversary of Ojitex' : 'Lễ kỷ niệm 25 năm Ojitex'}</h3>
        <p className="nm__lead" id="nmLead"></p>
        <p className="nm__teaser" id="nmTeaser"></p>
        <div className="nm__full" id="nmFull" hidden>
          <p className="nm__fullmark"><span id="nmFullMark">{en ? 'Full article' : 'Bài viết đầy đủ'}</span></p>
          <div className="nm__body" id="nmBody"></div>
          <p className="nm__source"><span id="nmSourcePrefix">{en ? 'Source:' : 'Nguồn:'}</span> <a id="nmSource" href="https://ojitex.com.vn/vn/tin-tuc.html" target="_blank" rel="noopener">ojitex.com.vn <svg className="icon" aria-hidden="true"><use href="#i-arrow-up-right" /></svg></a></p>
        </div>
        <div className="nm__foot">
          <button className="btn btn--ink nm__more" id="nmMore" type="button" aria-expanded="false" aria-controls="nmFull">
            <span id="nmMoreLabel">{en ? 'View details' : 'Xem chi tiết'}</span>
            <span className="btn__orb"><svg className="icon" aria-hidden="true"><use href="#i-arrow" /></svg></span>
          </button>
          <button className="btn btn--ghost" type="button" data-modal-close="">{en ? 'Close' : 'Đóng'}</button>
        </div>
      </div>
    </div>
  </div>
  );
}
