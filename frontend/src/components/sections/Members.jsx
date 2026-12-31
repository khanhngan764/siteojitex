import { TiltCard } from '../motion/TiltCard.jsx';
import { useLang } from '../../i18n/index.jsx';

const TAG_EN = { 'Nhà máy': 'Plant', 'Văn phòng': 'Office' };
const STAT_EN = { 'Công suất': 'Capacity', 'Nhân sự': 'Workforce', 'Diện tích': 'Area' };
const CLUSTER_EN = { north: { title: 'Northern region', subtitle: '4 locations' }, south: { title: 'Southern region', subtitle: '4 locations' } };
const NOTE_EN = { 'Năng lực: 40.000 tấn/năm': 'Capacity: 40,000 tons/year', 'Công suất: 32.000 tấn giấy cuộn/năm': 'Capacity: 32,000 tons of roll paper/year' };
const LEGEND_EN = {
  'Nhà máy bao bì gợn sóng': 'Corrugated packaging plants',
  'Nhà máy bao bì offset': 'Offset packaging plant',
  'Chi nhánh phân phối miền Trung': 'Central region distribution branch'
};

/**
 * Member network (#thanh-vien).
 *
 * - Full (`/thanh-vien`, default): illustrated map + 8 member cards with
 *   region tabs and the complete contact directory.
 * - Teaser (`teaser`, home page): the same map with both region clusters,
 *   the reconciled network figures and a single CTA to `/thanh-vien`; the
 *   directory itself lives only on the standalone page.
 */
export function Members({ members, teaser = false }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const { items, mapDots, mapClusters, mapLegend } = members;
  const totalPoints = mapLegend.reduce((sum, entry) => sum + (Number(entry.value) || 0), 0);
  const pointsLabel = String(totalPoints).padStart(2, '0');
  const legendLabel = (label) => (en ? (LEGEND_EN[label] || label) : label);
  const clusterText = (cluster) => {
    const ct = en ? (CLUSTER_EN[cluster.region] || {}) : {};
    return { title: ct.title || cluster.title, subtitle: ct.subtitle || cluster.subtitle };
  };

  const mapHead = (
    <div className="map-card__head">
      <div>
        <span className="map-card__kicker">{en ? 'Nationwide presence' : 'Hiện diện toàn quốc'}</span>
        <p><strong>08</strong> {en ? 'member locations' : 'cơ sở thành viên'}</p>
      </div>
      <span className="map-card__live"><i></i> {en ? 'In operation' : 'Đang vận hành'}</span>
    </div>
  );

  const mapCanvas = (
    <div className="map-stage" id="mapStage" data-active="all">
      <img className="map-stage__img" src="/assets/images/vietnam-map.svg" alt={en ? 'Illustrated map of Vietnam showing Ojitex member network' : 'Bản đồ Việt Nam minh họa mạng lưới thành viên Ojitex'} width="1000" height="1000" loading="lazy" />
      {mapDots.map((dot) => (
        <span
          className="map-dot"
          key={dot.title}
          style={{ '--x': dot.x, '--y': dot.y }}
          data-region={dot.region}
          title={dot.title}
        ></span>
      ))}
      {mapClusters.map((cluster) => {
        const text = clusterText(cluster);
        if (teaser) {
          return (
            <a
              className={`map-cluster map-cluster--${cluster.region} map-cluster--link`}
              href="/thanh-vien"
              key={cluster.region}
              aria-label={(en ? 'Explore the full member network – ' : 'Xem toàn bộ mạng lưới thành viên – ') + text.title}
            >
              <span className="map-cluster__count">{cluster.count}</span>
              <span className="map-cluster__text"><strong>{text.title}</strong><small>{text.subtitle}</small></span>
            </a>
          );
        }
        return (
          <button
            className={`map-cluster map-cluster--${cluster.region}`}
            type="button"
            data-region-jump={cluster.region}
            key={cluster.region}
          >
            <span className="map-cluster__count">{cluster.count}</span>
            <span className="map-cluster__text"><strong>{text.title}</strong><small>{text.subtitle}</small></span>
          </button>
        );
      })}
    </div>
  );

  const mapFoot = (
    <>
      <div className="map-card__legend">
        {mapLegend.map((entry) => (
          <div key={entry.label}><strong>{entry.value}</strong><span>{legendLabel(entry.label)}</span></div>
        ))}
      </div>
      <div className="map-card__total">
        <strong>{pointsLabel}</strong>
        <span>{en ? 'network points nationwide' : 'điểm mạng lưới toàn quốc'}</span>
      </div>
      <p className="map-card__hint">{en
        ? '08 member locations (07 corrugated plants + 01 offset plant) and 01 Central region distribution branch without a separate card.'
        : 'Gồm 08 cơ sở thành viên (07 nhà máy gợn sóng + 01 nhà máy offset) và 01 chi nhánh phân phối miền Trung chưa có thẻ riêng.'}</p>
      <p className="map-card__credit">{en ? 'Illustrated map: Simplemaps.com' : 'Bản đồ minh họa: Simplemaps.com'}</p>
    </>
  );

  if (teaser) {
    return (
      <section className="section members members--teaser" id="thanh-vien" aria-labelledby="members-title">
        <div className="container">
          <div className="members__teaser">
            <aside className="map-card map-card--teaser" data-reveal="" aria-label={en ? 'Ojitex member network map' : 'Bản đồ mạng lưới thành viên Ojitex'}>
              {mapHead}
              {mapCanvas}
              {mapFoot}
            </aside>

            <div className="members__teaser-body">
              <div className="section-head section-head--left" data-reveal="">
                <span className="kicker"><span className="kicker__num">03</span> {en ? 'Our network' : 'Thành viên'}</span>
                <h2 className="section-title" id="members-title">{en ? <>One Ojitex, <em>present</em><br />across Vietnam.</> : <>Một Ojitex, <em>hiện diện</em><br />khắp Việt Nam.</>}</h2>
              </div>
              <p className="members__lead members__lead--teaser" data-reveal="" style={{ '--delay': '.06s' }}>{en
                ? 'From Bien Hoa, Binh Duong and Long Thanh to Hai Phong, Bac Ninh, Ha Nam and Vinh Phuc – the Ojitex network is ready to support businesses nationwide.'
                : 'Từ Biên Hòa, Bình Dương, Long Thành đến Hải Phòng, Bắc Ninh, Hà Nam và Vĩnh Phúc – mạng lưới Ojitex sẵn sàng đồng hành cùng doanh nghiệp trên toàn quốc.'}</p>

              <ul className="members__metrics" role="list" data-reveal="" style={{ '--delay': '.1s' }}>
                <li><strong>08</strong><span>{en ? 'member locations' : 'cơ sở thành viên'}</span></li>
                <li><strong>04</strong><span>{en ? 'Northern region' : 'miền Bắc'}</span></li>
                <li><strong>04</strong><span>{en ? 'Southern region' : 'miền Nam'}</span></li>
                <li><strong>{pointsLabel}</strong><span>{en ? 'network points' : 'điểm mạng lưới'}</span></li>
              </ul>

              <div className="members__actions" data-reveal="" style={{ '--delay': '.14s' }}>
                <a className="btn btn--ink" href="/thanh-vien">{en ? 'Explore the member network' : 'Khám phá mạng lưới thành viên'} <span className="btn__orb"><svg className="icon"><use href="#i-arrow" /></svg></span></a>
                <a className="link-arrow" href="/lien-he">{en ? 'Contact our team' : 'Liên hệ đội ngũ Ojitex'} <svg className="icon"><use href="#i-arrow" /></svg></a>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section members" id="thanh-vien" aria-labelledby="members-title">
      <div className="container">
        <div className="members__head">
          <div className="section-head section-head--left" data-reveal="">
            <span className="kicker"><span className="kicker__num">03</span> {en ? 'Our network' : 'Thành viên'}</span>
            <h2 className="section-title" id="members-title">{en ? <>One Ojitex, <em>present</em><br />across Vietnam.</> : <>Một Ojitex, <em>hiện diện</em><br />khắp Việt Nam.</>}</h2>
          </div>
          <p className="members__lead" data-reveal="" style={{ '--delay': '.08s' }}>{en ? 'From Bien Hoa, Binh Duong, Long Thanh to Hai Phong, Bac Ninh, Ha Nam and Vinh Phuc – Ojitex member network spans three regions, ready to support businesses nationwide.' : 'Từ Biên Hòa, Bình Dương, Long Thành đến Hải Phòng, Bắc Ninh, Hà Nam và Vĩnh Phúc – mạng lưới thành viên Ojitex trải dài ba miền, sẵn sàng đồng hành cùng doanh nghiệp trên toàn quốc.'}</p>
        </div>

        <div className="members__grid">
          <aside className="map-card" data-reveal="" aria-label={en ? 'Ojitex member network map' : 'Bản đồ mạng lưới thành viên Ojitex'}>
            {mapHead}
            {mapCanvas}
            {mapFoot}
          </aside>

          <div className="members__list">
            <div className="member-tabs" role="group" aria-label={en ? 'Filter members by region' : 'Lọc thành viên theo khu vực'} data-reveal="">
              <button className="member-tab is-active" type="button" data-region-filter="all" aria-pressed="true">{en ? 'All' : 'Tất cả'} <span>08</span></button>
              <button className="member-tab" type="button" data-region-filter="north" aria-pressed="false">{en ? 'North' : 'Miền Bắc'} <span>04</span></button>
              <button className="member-tab" type="button" data-region-filter="south" aria-pressed="false">{en ? 'South' : 'Miền Nam'} <span>04</span></button>
            </div>

            <div className="member-grid" id="memberGrid">
              {items.map((card) => (
                <TiltCard as="article" className="member-card" data-region={card.region} hidden={card.region === 'north'} key={card.idx} max={5} scale={1.01}>
                  <div className="member-card__top">
                    <span className="member-card__idx">{card.idx}</span>
                    <span className={card.tagVariant ? `member-card__tag member-card__tag--${card.tagVariant}` : 'member-card__tag'}>{en ? (TAG_EN[card.tag] || card.tag) : card.tag}</span>
                  </div>
                  <h3>{card.name}</h3>
                  <p className="member-card__addr"><svg className="icon"><use href="#i-pin" /></svg> {card.address}</p>
                  {card.stats ? (
                    <div className="member-stats">
                      {card.stats.map((stat) => (
                        <div key={stat.label}><small>{en ? (STAT_EN[stat.label] || stat.label) : stat.label}</small><strong>{stat.value}</strong></div>
                      ))}
                    </div>
                  ) : (
                    <div className="member-card__note">{en ? (NOTE_EN[card.note] || card.note) : card.note}</div>
                  )}
                  <div className="member-card__foot">
                    <a href={card.phoneHref}><svg className="icon"><use href="#i-phone" /></svg> {card.phone}</a>
                    <a className="member-card__map" href={card.mapUrl} target="_blank" rel="noopener">{en ? 'View map' : 'Xem bản đồ'} <svg className="icon"><use href="#i-arrow-up-right" /></svg></a>
                  </div>
                </TiltCard>
              ))}
            </div>

            <p className="members__note">{en ? 'Location & phone information referenced from Ojitex Vietnam Co., Ltd. Administrative addresses may be updated per current regulations.' : 'Thông tin địa điểm & điện thoại tham chiếu từ Công ty TNHH Ojitex (Việt Nam). Địa giới hành chính có thể được cập nhật theo quy định hiện hành.'}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
