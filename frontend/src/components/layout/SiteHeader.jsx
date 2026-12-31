import { NAV_ITEMS, ABOUT_SUBMENU, navHref, pageHref, aboutSubHref } from '../../lib/routes.js';
import { useLang } from '../../i18n/index.jsx';
import { Magnetic } from '../motion/Magnetic.jsx';

export function SiteHeader({ standalone = false, activeNav = null }) {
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
    <header className="site-header" id="siteHeader">
      <div className="container site-header__inner">
        <a className="brand" href={pageHref('#trang-chu', standalone)} aria-label={t('brand.aria')}>
          <img className="brand__mark" src="/assets/images/ojitex-mark.png" alt="" width="48" height="48" />
          <span className="brand__text">
            <span className="brand__name">OJITEX</span>
            <span className="brand__sub">VIETNAM <i></i> SINCE 2000</span>
          </span>
        </a>

        <nav className="main-nav" aria-label={t('nav.aria')}>
          {NAV_ITEMS.map((item, index) => {
            const isActive = standalone ? item.nav === activeNav : item.nav === 'trang-chu';
            const label = labels[item.nav] || item.label;
            const link = (
              <a
                className={isActive ? 'nav-link is-active' : 'nav-link'}
                href={navHref(item.nav, standalone)}
                data-nav={item.nav}
                aria-current={standalone && isActive ? 'page' : undefined}
              >{label}</a>
            );

            if (item.nav !== 'gioi-thieu') {
              return <span className="nav-item" key={item.nav}>{link}</span>;
            }

            return (
              <div className="nav-item nav-item--has-sub" key={item.nav}>
                {link}
                <div className="nav-submenu" aria-label={t('nav.about')}>
                  {ABOUT_SUBMENU.map((sub) => (
                    <a
                      key={sub.slug}
                      className="nav-submenu__link"
                      href={aboutSubHref(sub.slug)}
                    >{t('aboutSub.' + sub.slug) || sub.label}</a>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="site-header__actions">
          <Magnetic strength={0.2} className="magnetic-cta">
            <a className="btn btn--ink btn--sm header-cta" href={pageHref('#lien-he', standalone)}>{t('nav.quote')} <span className="btn__orb"><svg className="icon"><use href="#i-arrow-up-right" /></svg></span></a>
          </Magnetic>
          <button className="menu-toggle" id="menuToggle" type="button" aria-label={t('menu.open')} aria-expanded="false" aria-controls="mobileMenu">
            <svg className="icon"><use href="#i-menu" /></svg>
          </button>
        </div>
      </div>
    </header>
  );
}
