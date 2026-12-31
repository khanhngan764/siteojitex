import { useLang } from '../../i18n/index.jsx';

export function PageBreadcrumb({ current, currentAs = 'h1' }) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const labels = { 'Giới thiệu': t('nav.about'), 'Sản phẩm': t('nav.products'), 'Thành viên': t('nav.members'), 'Tin tức': t('nav.news'), 'Liên hệ': t('nav.contact') };
  const cur = en ? (labels[current] || current) : current;
  const CurrentTag = currentAs;
  return (
    <div className="page-crumb" aria-label="breadcrumb">
      <div className="container page-crumb__inner">
        <div className="page-crumb__row">
          <a href="/">{t('breadcrumb.home')}</a>
          <span className="page-crumb__sep" aria-hidden="true">/</span>
          <CurrentTag className="page-crumb__current" aria-current="page">{cur}</CurrentTag>
        </div>
      </div>
    </div>
  );
}
