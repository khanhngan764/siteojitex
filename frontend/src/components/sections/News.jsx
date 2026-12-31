import { useLang } from '../../i18n/index.jsx';
import { TiltCard } from '../motion/TiltCard.jsx';
import { Magnetic } from '../motion/Magnetic.jsx';

const EN = {
  anniversary: { tag: 'Event', cardTitle: 'Ojitex’s 25th Anniversary: A Quarter-Century Journey of Creating Value', excerpt: 'Under the theme “Green Legacy – Bright Future”, Ojitex looks back on its 25-year journey and honours the people behind this proud milestone.', imgAlt: 'Ojitex leaders and employees at the company’s 25th anniversary celebration', mediaAriaLabel: 'Read: 25th Anniversary of Ojitex' },
  safety: { tag: 'Safety', cardTitle: 'OAP Safety Officers Meeting 2025: Raising Safety Standards, Stepping Confidently into the Future', excerpt: 'Ojitex Vietnam joins other units in the Group to share experience and set the safety direction for 2025.', imgAlt: 'OAP Safety Officers Meeting 2025 of Oji Holdings Group', mediaAriaLabel: 'Read: OAP Safety Officers Meeting 2025' },
  trip: { tag: 'Culture', cardTitle: 'Connecting Journey – Company Trip 2025', excerpt: 'The three plants in Bien Hoa – Binh Duong – Long Thanh set off together for Nha Trang, continuing the story of solidarity.', imgAlt: 'Ojitex employees joining team-building activities on Nha Trang beach', mediaAriaLabel: 'Read: Connecting Journey – Company Trip 2025' }
};

/**
 * News section (#tin-tuc): the first article from GET /api/news is featured,
 * the following ones are side cards. `data-open-news` triggers the article
 * modal (features/news.js).
 *
 * On the home page (`preview`) the feature stays full-size while the two
 * remaining articles become compact links and "View all news" points to the
 * internal `/tin-tuc` page. The standalone page shows the full side cards.
 */
const SIDE_DELAYS = ['.08s', '.14s'];

export function News({ news, preview = false }) {
  const { lang } = useLang();
  const en = lang === 'en';
  if (!news.length) return null;
  const localize = (a) => { const m = en ? EN[a.key] : null; return m ? { ...a, ...m } : a; };
  const [featureRaw, ...sideRaw] = news;
  const feature = localize(featureRaw);
  const side = sideRaw.map(localize);

  return (
    <section className={preview ? 'section news news--preview' : 'section news'} id="tin-tuc" aria-labelledby="news-title">
      <div className="container">
        <div className="news__head">
          <div className="section-head section-head--left" data-reveal="">
            <span className="kicker"><span className="kicker__num">04</span> {en ? 'News' : 'Tin tức'}</span>
            <h2 className="section-title" id="news-title">{en ? <>What’s new at <em>Ojitex.</em></> : <>Chuyển động từ <em>Ojitex.</em></>}</h2>
          </div>
          {preview ? (
            <Magnetic strength={0.18} className="magnetic-cta">
              <a className="btn btn--outline news__all" href="/tin-tuc" data-reveal="" style={{ '--delay': '.06s' }}>{en ? 'View all news' : 'Xem tất cả tin tức'} <span className="btn__orb"><svg className="icon"><use href="#i-arrow" /></svg></span></a>
            </Magnetic>
          ) : null}
        </div>

        <div className="news__grid">
          <TiltCard as="article" className="news-feature" data-reveal="" max={4} scale={1.008}>
            <button className="news-feature__media" type="button" data-open-news={feature.key} aria-label={feature.mediaAriaLabel}>
              <img src={feature.img} alt={feature.imgAlt} width={feature.imgWidth} height={feature.imgHeight} loading="lazy" />
              <span className="news-tag news-tag--float">{feature.tag}</span>
              <span className="news-date"><svg className="icon"><use href="#i-clock" /></svg> {feature.date}</span>
            </button>
            <div className="news-feature__body">
              <h3><button type="button" data-open-news={feature.key}>{feature.cardTitle}</button></h3>
              <p>{feature.excerpt}</p>
              <button className="link-arrow" type="button" data-open-news={feature.key}>{en ? 'Read article' : 'Đọc bài viết'} <svg className="icon"><use href="#i-arrow" /></svg></button>
            </div>
          </TiltCard>

          {preview ? (
            <div className="news-links" data-reveal="" style={{ '--delay': '.08s' }}>
              {side.map((article) => (
                <button className="news-link" type="button" data-open-news={article.key} key={article.key}>
                  <span className="news-link__media">
                    <img src={article.img} alt="" width={article.imgWidth} height={article.imgHeight} loading="lazy" />
                  </span>
                  <span className="news-link__body">
                    <span className="news-link__meta"><span className="news-tag">{article.tag}</span><span className="news-date"><svg className="icon"><use href="#i-clock" /></svg> {article.date}</span></span>
                    <span className="news-link__title">{article.cardTitle}</span>
                    <span className="news-link__more">{en ? 'Read article' : 'Đọc bài viết'} <svg className="icon"><use href="#i-arrow" /></svg></span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="news-side">
              {side.map((article, index) => (
                <TiltCard as="article" className="news-card" data-reveal="" style={{ '--delay': SIDE_DELAYS[index] || '.14s' }} key={article.key} max={5} scale={1.01}>
                  <button className="news-card__media" type="button" data-open-news={article.key} aria-label={article.mediaAriaLabel} tabIndex={-1}>
                    <img src={article.img} alt={article.imgAlt} width={article.imgWidth} height={article.imgHeight} loading="lazy" />
                  </button>
                  <div className="news-card__body">
                    <div className="news-card__meta"><span className="news-tag">{article.tag}</span><span className="news-date"><svg className="icon"><use href="#i-clock" /></svg> {article.date}</span></div>
                    <h3><button type="button" data-open-news={article.key}>{article.cardTitle}</button></h3>
                    <p>{article.excerpt}</p>
                    <button className="link-arrow link-arrow--sm" type="button" data-open-news={article.key}>{en ? 'Read article' : 'Đọc bài viết'} <svg className="icon"><use href="#i-arrow" /></svg></button>
                  </div>
                </TiltCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
