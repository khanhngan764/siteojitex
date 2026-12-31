import { NAV_ITEMS, ABOUT_SUBMENU, navHref, pageHref, aboutSubHref } from '../../lib/routes.js';
import { useLang } from '../../i18n/index.jsx';

export function MobileMenu({ standalone = false, activeNav = null }) {
  const { t } = useLang();
  const labels = {
    'trang-chu': t('nav.home'),
    'gioi-thieu': t('nav.about'),
    'san-pham': t('nav.products'),
    'thanh-vien': t('nav.members'),
    'tin-tuc': t('nav.news'),
    'lien-he': t('nav.contact')
  };
  return (
    <div className="mobile-menu" id="mobileMenu" aria-hidden="true">
      <div className="mobile-menu__backdrop" data-menu-close=""></div>
      <div className="mobile-menu__panel" role="dialog" aria-modal="true" aria-label={t('menu.title')}>
        <div className="mobile-menu__top">
          <a className="brand" href={pageHref('#trang-chu', standalone)} data-menu-close="">
            <img className="brand__mark" src="/assets/images/ojitex-mark.png" alt="" width="44" height="44" />
            <span className="brand__text"><span className="brand__name">OJITEX</span><span className="brand__sub">VIETNAM <i></i> SINCE 2000</span></span>
          </a>
          <button className="icon-btn" type="button" data-menu-close="" aria-label={t('menu.close')}><svg className="icon"><use href="#i-close" /></svg></button>
        </div>
        <nav className="mobile-nav" aria-label={t('menu.mobileAria')}>
          {NAV_ITEMS.map((item, index) => (
            <div className="mobile-nav__group" key={item.nav}>
              <a
                href={navHref(item.nav, standalone)}
                data-menu-close=""
                aria-current={standalone ? (item.nav === activeNav ? 'page' : undefined) : (item.nav === 'trang-chu' ? 'true' : undefined)}
                className={item.nav === 'gioi-thieu' ? 'mobile-nav__link mobile-nav__link--parent' : 'mobile-nav__link'}
              >
                <span>{String(index + 1).padStart(2, '0')}</span> {labels[item.nav] || item.label} <svg className="icon"><use href="#i-arrow-up-right" /></svg>
              </a>
              {item.nav === 'gioi-thieu' ? (
                <div className="mobile-subnav" aria-label={t('nav.about')}>
                  {ABOUT_SUBMENU.map((sub) => (
                    <a key={sub.slug} href={aboutSubHref(sub.slug)} data-menu-close="" className="mobile-subnav__link">
                      <span className="mobile-subnav__dot" aria-hidden="true"></span>
                      {t('aboutSub.' + sub.slug) || sub.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          <p>{t('menu.hotline')}</p>
          <a href="tel:02513835800">02513 835 800</a>
          <a href="mailto:info@ojitex.com.vn">info@ojitex.com.vn</a>
          <a className="btn btn--lime btn--block" href={pageHref('#lien-he', standalone)} data-menu-close="">{t('menu.quote')} <svg className="icon"><use href="#i-arrow" /></svg></a>
        </div>
      </div>
    </div>
  );
}
