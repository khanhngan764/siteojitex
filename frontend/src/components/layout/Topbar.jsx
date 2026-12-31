import { useLang } from '../../i18n/index.jsx';

/** Utility bar above the header: parent group, hotline, email, careers. */
export function Topbar() {
  const { lang, setLang, t } = useLang();
  const next = lang === 'vi' ? 'en' : 'vi';
  return (
    <div className="topbar">
      <div className="container topbar__inner">
        <p className="topbar__tag"><span className="dot"></span> {t('topbar.tag')} <span className="topbar__sep">Â·</span> {t('topbar.exp')}</p>
        <div className="topbar__links">
          <a href="tel:02513835800"><svg className="icon"><use href="#i-phone" /></svg> 02513 835 800</a>
          <a href="mailto:info@ojitex.com.vn"><svg className="icon"><use href="#i-mail" /></svg> info@ojitex.com.vn</a>
          <a className="topbar__career" href="https://ojitex.com.vn/vn/tuyen-dung.html" target="_blank" rel="noopener">{t('topbar.careers')} <svg className="icon"><use href="#i-arrow-up-right" /></svg></a>
          <button
            type="button"
            className="lang-switch"
            onClick={() => setLang(next)}
            aria-label={lang === 'vi' ? 'Switch to English' : 'Chuyá»ƒn sang Tiáº¿ng Viá»‡t'}
            aria-pressed={lang === 'en'}
            title={lang === 'vi' ? 'English' : 'Tiáº¿ng Viá»‡t'}
          >
            <img className="lang-switch__icon" src="/assets/images/lang-toggle.svg" alt="" width="28" height="28" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

