import { pageHref } from '../../lib/routes.js';
import { useLang } from '../../i18n/index.jsx';
import { Magnetic } from '../motion/Magnetic.jsx';

export function Hero({ stats, standalone = false }) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  return (
    <section className="hero" id="trang-chu" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__blob hero__blob--blue"></span>
        <span className="hero__blob hero__blob--lime"></span>
        <span className="hero__glow hero__glow--a"></span>
        <span className="hero__glow hero__glow--b"></span>
        <svg className="hero__waves" viewBox="0 0 900 260" fill="none" preserveAspectRatio="none">
          <path d="M0 40C110 0 190 80 300 40S490 0 600 40s190 80 300 40" stroke="currentColor" strokeWidth="1.3" />
          <path d="M0 68C110 28 190 108 300 68S490 28 600 68s190 80 300 40" stroke="currentColor" strokeWidth="1.3" />
          <path d="M0 96C110 56 190 136 300 96S490 56 600 96s190 80 300 40" stroke="currentColor" strokeWidth="1.3" />
          <path d="M0 124C110 84 190 164 300 124S490 84 600 124s190 80 300 40" stroke="currentColor" strokeWidth="1.3" />
          <path d="M0 152C110 112 190 192 300 152S490 112 600 152s190 80 300 40" stroke="currentColor" strokeWidth="1.3" />
        </svg>
        <span className="hero__grain"></span>
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow" data-reveal=""><span className="eyebrow__dot"></span> {t('hero.eyebrow')} <span className="eyebrow__sep">·</span> {t('hero.eyebrow2')}</p>
          <h1 className="hero__title" id="hero-title" data-reveal="" style={{ '--delay': '.06s' }}>
            <span className="hero__line"><span className="hero__line-inner">{t('hero.line1a')}<span className="mark-swash">{t('hero.line1b')}<svg viewBox="0 0 330 26" preserveAspectRatio="none" aria-hidden="true"><path d="M4 19C77 7 177 4 326 11" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" /></svg></span></span></span>
            <span className="hero__line hero__line--serif"><span className="hero__line-inner"><em>{t('hero.line2')}</em></span></span>
            <span className="hero__line"><span className="hero__line-inner">{t('hero.line3')}</span></span>
          </h1>
          <p className="hero__lead" data-reveal="" style={{ '--delay': '.12s' }}>{t('hero.lead')}</p>
          <div className="hero__actions" data-reveal="" style={{ '--delay': '.18s' }}>
            <Magnetic strength={0.22} className="magnetic-cta">
              <a className="btn btn--ink btn--lg" href={pageHref('#san-pham', standalone)}>{t('hero.cta')} <span className="btn__orb"><svg className="icon"><use href="#i-arrow" /></svg></span></a>
            </Magnetic>
            <Magnetic strength={0.16} className="magnetic-cta">
              <button className="btn-play" type="button" data-open-modal="aboutModal">
                <span className="btn-play__circle"><svg className="icon"><use href="#i-spark" /></svg></span>
                <span><small>{t('hero.storySmall')}</small><strong>{t('hero.storyStrong')}</strong></span>
              </button>
            </Magnetic>
          </div>
          <div className="hero__proof" data-reveal="" style={{ '--delay': '.24s' }}>
            <div className="hero__proof-icons" aria-hidden="true">
              <span><svg className="icon"><use href="#i-shield" /></svg></span>
              <span><svg className="icon"><use href="#i-leaf" /></svg></span>
              <span><svg className="icon"><use href="#i-globe" /></svg></span>
            </div>
            <p><strong>{t('hero.proofStrong')}</strong><br />{t('hero.proofCerts')}</p>
          </div>
        </div>

        <div className="hero__art" data-reveal="" style={{ '--delay': '.1s' }}>
          <div className="hero__outline" aria-hidden="true"></div>
          <figure className="hero__photo">
            <img src="/assets/images/hero-facade.webp" alt={en ? 'Ojitex Vietnam headquarters at Bien Hoa II Industrial Park, Dong Nai' : 'Trụ sở Công ty TNHH Ojitex (Việt Nam) tại KCN Biên Hòa II, Đồng Nai'} width="1200" height="1500" fetchPriority="high" />
            <span className="hero__photo-shade" aria-hidden="true"></span>
          </figure>

          <div className="hero__stamp" aria-hidden="true">
            <svg className="hero__stamp-text" viewBox="0 0 120 120">
              <defs><path id="stampCircle" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" /></defs>
              <text><textPath href="#stampCircle" startOffset="0%">GREEN LEGACY • BRIGHT FUTURE • OJITEX • </textPath></text>
            </svg>
            <span className="hero__stamp-center"><svg className="icon"><use href="#i-leaf" /></svg></span>
          </div>

          <div className="hero__product" aria-hidden="true">
            <span className="hero__product-disc"></span>
            <img src="/assets/images/hero-box.png" alt="" width="900" height="588" />
          </div>

          <div className="hero__card">
            <span className="hero__card-icon"><svg className="icon"><use href="#i-leaf" /></svg></span>
            <span><strong>{t('hero.cardStrong')}</strong><small>{t('hero.cardSmall')}</small></span>
          </div>

          <svg className="hero__corr" viewBox="0 0 260 90" fill="none" aria-hidden="true">
            <path d="M2 14c30-22 62 22 92 0s62 22 92 0 62 22 92 0" stroke="currentColor" strokeWidth="1.4" />
            <path d="M2 30c30-22 62 22 92 0s62 22 92 0 62 22 92 0" stroke="currentColor" strokeWidth="1.4" />
            <path d="M2 46c30-22 62 22 92 0s62 22 92 0 62 22 92 0" stroke="currentColor" strokeWidth="1.4" />
            <path d="M2 62c30-22 62 22 92 0s62 22 92 0 62 22 92 0" stroke="currentColor" strokeWidth="1.4" />
            <path d="M2 78c30-22 62 22 92 0s62 22 92 0 62 22 92 0" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </div>
      </div>

      <a className="hero__scroll" href={pageHref('#gioi-thieu', standalone)} aria-label={t('hero.scrollAria')}>
        <span className="hero__scroll-line" aria-hidden="true"><i></i></span>
        <span className="hero__scroll-text">{t('hero.scroll')}</span>
      </a>

      <div className="container stats-wrap">
        <div className="stats" data-reveal="">
          {stats.map((stat) => (
            <div className="stat" key={stat.label}>
              <div className="stat__num">
                <span data-count={String(stat.value)}>{String(stat.value)}</span>
                {stat.suffix ? <span className="stat__suffix">{stat.suffix}</span> : null}
              </div>
              <p className="stat__label">{en ? ({ 'Năm kinh nghiệm': 'Years of experience', 'Nhà máy sản xuất': 'Manufacturing plants', 'Nhân sự': 'Employees', 'Triệu m²/tháng': 'Million m²/month' }[stat.label] || stat.label) : stat.label}</p>
            </div>
          ))}
          <svg className="stats__deco" viewBox="0 0 260 150" fill="none" aria-hidden="true">
            <path d="M20 20h220v110H20z" stroke="currentColor" strokeWidth="1.2" />
            <path d="M60 0v150M120 0v150M180 0v150M0 55h260M0 105h260" stroke="currentColor" strokeWidth="1" opacity=".55" />
          </svg>
        </div>
      </div>
    </section>
  );
}
