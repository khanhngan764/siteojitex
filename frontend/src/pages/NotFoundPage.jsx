import { PageLayout } from './PageLayout.jsx';
import { NOT_FOUND_TITLE } from '../lib/routes.js';
import { useLang } from '../i18n/index.jsx';

/**
 * Fallback for URLs that are not the home page or one of the five menu pages.
 */
export function NotFoundPage({ data }) {
  const { lang } = useLang();
  const en = lang === 'en';
  return (
    <PageLayout data={data} standalone title={en ? 'Page not found – Ojitex Vietnam' : NOT_FOUND_TITLE}>
      <div className="page-standalone" data-page="not-found">
        <section className="section page-missing" aria-labelledby="missing-title">
          <div className="container page-missing__inner">
            <span className="kicker"><span className="kicker__num">404</span> {en ? 'Page not found' : 'Không tìm thấy trang'}</span>
            <h1 className="section-title" id="missing-title">{en ? <>This page <em>does not exist.</em></> : <>Trang này <em>không tồn tại.</em></>}</h1>
            <p className="page-missing__lead">{en ? 'The URL you visited does not match any Ojitex Vietnam page. Go back home or choose an item from the menu.' : 'Đường dẫn bạn truy cập không khớp với bất kỳ mục nào của Ojitex Việt Nam. Hãy quay về trang chủ hoặc chọn một mục trong menu.'}</p>
            <a className="btn btn--ink" href="/">{en ? 'Back to home' : 'Về trang chủ'} <span className="btn__orb"><svg className="icon"><use href="#i-arrow" /></svg></span></a>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
