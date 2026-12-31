import { pageHref } from '../../lib/routes.js';
import { useLang } from '../../i18n/index.jsx';

const ABOUT_SLIDES = [
  {
    tab: 'Sản xuất', tag: 'Sản xuất · Chuẩn Nhật Bản', title: 'Tinh thần Nhật Bản',
    text: 'Dây chuyền carton tự động, kiểm soát chất lượng theo tiêu chuẩn ISO 9001 & ISO 14001.',
    img: '/assets/images/about-factory.webp', alt: 'Dây chuyền sản xuất carton tự động tại nhà máy Ojitex',
    width: 1500, height: 844, pos: '50% 55%', posM: '58% 55%'
  },
  {
    tab: 'Biên Hòa', tag: 'Khởi nguồn · Biên Hòa', title: 'Nơi hành trình bắt đầu',
    text: 'Từ năm 2000, Ojitex Việt Nam đặt nền móng cho bao bì carton chuẩn Nhật trên đất Việt.',
    img: '/assets/images/hero-facade.webp', alt: 'Trụ sở Ojitex (Việt Nam) tại Biên Hòa với cờ Việt Nam và Nhật Bản',
    width: 1200, height: 1500, pos: '50% 42%', posM: '50% 44%'
  },
  {
    tab: 'Long Thành', tag: 'Vươn tầm · Long Thành', title: 'Nhà máy xanh của tương lai',
    text: '80.000 m² vận hành tự động hóa toàn diện, công suất 120 triệu m²/năm, tiên phong giảm phát thải.',
    img: '/assets/images/about-long-thanh.webp', alt: 'Nhà máy Ojitex Long Thành với khuôn viên xanh',
    width: 900, height: 406, pos: '56% 58%', posM: '60% 58%'
  },
  {
    tab: 'Tự động hóa', tag: 'Tự động hóa', title: 'Chính xác trong từng chuyển động',
    text: 'Robot và dây chuyền đóng gói tự động giữ chất lượng đồng đều, vận hành ổn định.',
    img: '/assets/images/carousel-robot.webp', alt: 'Cánh tay robot tự động gấp xếp thùng carton trong nhà máy Ojitex',
    width: 1600, height: 900, pos: '62% 50%', posM: '76% 50%'
  },
  {
    tab: 'Con người', tag: 'Con người · 25 năm', title: 'Một hành trình, một gia đình',
    text: 'Những người Ojitex viết tiếp câu chuyện “Green Legacy – Bright Future” bằng sự đoàn kết và sáng tạo.',
    img: '/assets/images/news-trip.webp', alt: 'Đội ngũ Ojitex cùng nhau trong chuyến team building bên bờ biển',
    width: 1200, height: 800, pos: '50% 52%', posM: '56% 52%'
  }
];

const EN = [
  { tab: 'Manufacturing', tag: 'Manufacturing · Japanese Standard', title: 'Japanese Spirit', text: 'Automated carton lines with strict quality control under ISO 9001 & ISO 14001.', alt: 'Automated carton production line at Ojitex factory' },
  { tab: 'Bien Hoa', tag: 'Origins · Bien Hoa', title: 'Where the journey began', text: 'Since 2000, Ojitex Vietnam has laid the foundation for Japanese-standard carton packaging in Vietnam.', alt: 'Ojitex Vietnam headquarters in Bien Hoa with Vietnam and Japan flags' },
  { tab: 'Long Thanh', tag: 'A vision · Long Thanh', title: 'The green factory of the future', text: '80,000 m² fully automated, 120 million m²/year capacity, pioneering emission reduction.', alt: 'Ojitex Long Thanh factory with green campus' },
  { tab: 'Automation', tag: 'Automation', title: 'Precision in every movement', text: 'Robots and automated packing lines ensure consistent quality and stable operation.', alt: 'Robotic arm stacking carton boxes in Ojitex factory' },
  { tab: 'People', tag: 'People · 25 years', title: 'One journey, one family', text: 'Ojitex people continue the "Green Legacy – Bright Future" story with unity and creativity.', alt: 'Ojitex team together on a beach team-building trip' }
];

const pad2 = (n) => (n < 10 ? '0' : '') + n;

export function About({ standalone = false, compact = false }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const slides = ABOUT_SLIDES.map((s, i) => (en ? { ...s, ...EN[i] } : s));
  const total = slides.length;
  return (
    <section className={compact ? 'section about about--compact' : 'section about'} id="gioi-thieu" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__visual" data-reveal="">
          <span className="about__ring" aria-hidden="true"></span>

          <div className="about-carousel is-paused" id="aboutCarousel" role="region" aria-roledescription="carousel" aria-label={en ? 'Ojitex Vietnam introduction images' : 'Hình ảnh giới thiệu Ojitex Việt Nam'} tabIndex={0}>
            <div className="about-carousel__deck">
              <div className="about-carousel__frame">
                <div className="about-carousel__stage" id="aboutStage" aria-live="off">
                  {slides.map((slide, i) => (
                    <div
                      key={slide.img}
                      className={'about-slide' + (i === 0 ? ' is-active' : '')}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={i + 1 + ' / ' + total + ': ' + slide.title}
                      aria-hidden={i === 0 ? 'false' : 'true'}
                      data-about-slide={i}
                    >
                      <figure className="about-slide__figure">
                        <img
                          src={slide.img}
                          alt={slide.alt}
                          width={slide.width}
                          height={slide.height}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          style={{ '--pos': slide.pos, '--pos-m': slide.posM }}
                        />
                      </figure>
                      <span className="about-slide__shade" aria-hidden="true"></span>
                      <div className="about-slide__caption">
                        <span className="about-slide__tag"><i aria-hidden="true"></i> {slide.tag}</span>
                        <h3>{slide.title}</h3>
                        <p>{slide.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="about-carousel__nav" role="group" aria-label={en ? 'Slideshow controls' : 'Điều khiển trình chiếu'}>
                  <span className="about-carousel__count" aria-hidden="true"><strong id="aboutCurrent">01</strong><span>/ {pad2(total)}</span></span>
                  <button className="about-btn" id="aboutPrev" type="button" aria-label={en ? 'Previous image' : 'Xem ảnh trước'} aria-controls="aboutStage" title={en ? 'Previous image' : 'Ảnh trước'}>
                    <svg className="icon" aria-hidden="true"><use href="#i-chevron-left" /></svg>
                  </button>
                  <button className="about-btn about-btn--toggle" id="aboutToggle" type="button" aria-label={en ? 'Pause auto slideshow' : 'Tạm dừng tự động trình chiếu'} aria-controls="aboutStage" title={en ? 'Pause auto slideshow' : 'Tạm dừng tự động trình chiếu'}>
                    <svg className="icon about-icon-pause" aria-hidden="true"><use href="#i-pause" /></svg>
                    <svg className="icon about-icon-play" aria-hidden="true"><use href="#i-play" /></svg>
                  </button>
                  <button className="about-btn" id="aboutNext" type="button" aria-label={en ? 'Next image' : 'Xem ảnh tiếp theo'} aria-controls="aboutStage" title={en ? 'Next image' : 'Ảnh tiếp theo'}>
                    <svg className="icon" aria-hidden="true"><use href="#i-chevron-right" /></svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="about-carousel__tabs" id="aboutTabs" role="group" aria-label={en ? 'Choose image to view' : 'Chọn ảnh muốn xem'}>
              {slides.map((slide, i) => (
                <button
                  key={slide.img}
                  className={'about-tab' + (i === 0 ? ' is-active' : '')}
                  type="button"
                  data-about-go={i}
                  aria-label={(en ? 'View image ' : 'Xem ảnh ') + (i + 1) + ': ' + slide.tab}
                  aria-controls="aboutStage"
                  aria-current={i === 0 ? 'true' : undefined}
                >
                  <span className="about-tab__num">{pad2(i + 1)}</span>
                  <span className="about-tab__name">{slide.tab}</span>
                  <span className="about-tab__bar" aria-hidden="true"><i></i></span>
                </button>
              ))}
            </div>

            <p className="sr-only" id="aboutAnnouncer" role="status" aria-live="polite" aria-atomic="true"></p>
          </div>

          <div className="about__badge" aria-hidden="true">
            <span className="about__badge-since">Since</span>
            <strong>2000</strong>
            <span className="about__badge-place">{en ? 'Bien Hoa, Dong Nai' : 'Biên Hòa, Đồng Nai'}</span>
          </div>
          <svg className="about__corr" viewBox="0 0 180 120" fill="none" aria-hidden="true">
            <path d="M2 16c22-16 44 16 66 0s44 16 66 0 44 16 66 0" stroke="currentColor" strokeWidth="1.4" />
            <path d="M2 36c22-16 44 16 66 0s44 16 66 0 44 16 66 0" stroke="currentColor" strokeWidth="1.4" />
            <path d="M2 56c22-16 44 16 66 0s44 16 66 0 44 16 66 0" stroke="currentColor" strokeWidth="1.4" />
            <path d="M2 76c22-16 44 16 66 0s44 16 66 0 44 16 66 0" stroke="currentColor" strokeWidth="1.4" />
            <path d="M2 96c22-16 44 16 66 0s44 16 66 0 44 16 66 0" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </div>

        <div className="about__content">
          <div className="section-head section-head--left" data-reveal="">
            <span className="kicker"><span className="kicker__num kicker__num--icon" aria-hidden="true"><svg className="icon"><use href="#i-spark" /></svg></span> {en ? 'About us' : 'Giới thiệu'}</span>
            <h2 className="section-title" id="about-title">{en ? <>Japanese spirit,<br /><em>Vietnamese</em> aspiration.</> : <>Tinh thần Nhật Bản,<br /><em>khát vọng</em> Việt Nam.</>}</h2>
          </div>
          <p className="about__lead" data-reveal="">{compact
            ? (en ? <>Ojitex Vietnam Co., Ltd. is a <strong>100% Japan-invested</strong> company and a member of Oji Holdings – a Japanese paper and packaging group.</> : <>Công ty TNHH Ojitex (Việt Nam) là doanh nghiệp <strong>100% vốn Nhật Bản</strong>, thành viên của Tập đoàn Oji Holdings – tập đoàn giấy và bao bì đến từ Nhật Bản.</>)
            : (en ? <>Ojitex Vietnam Co., Ltd. is a <strong>100% Japan-invested</strong> company and a member of Oji Holdings – a paper and packaging group with over 150 years of history.</> : <>Công ty TNHH Ojitex (Việt Nam) là doanh nghiệp <strong>100% vốn Nhật Bản</strong>, thành viên của Tập đoàn Oji Holdings – tập đoàn giấy và bao bì lâu đời với hơn 150 năm lịch sử.</>)}</p>
          {compact ? null : (
            <p className="about__text" data-reveal="">{en ? <>Since 2000 in Bien Hoa, we have continuously expanded our manufacturing capability to serve food, electronics, garment, and consumer goods industries. With the philosophy <em>“We don’t just make cartons – we create optimal packaging solutions”</em>, Ojitex pioneers automation, green energy, and eco-friendly materials.</> : <>Từ năm 2000 tại Biên Hòa, chúng tôi không ngừng mở rộng năng lực sản xuất để phục vụ các ngành thực phẩm, điện tử, may mặc và hàng tiêu dùng. Với triết lý <em>“Không chỉ sản xuất thùng carton – chúng tôi tạo ra giải pháp bao bì tối ưu”</em>, Ojitex tiên phong ứng dụng tự động hóa, năng lượng xanh và vật liệu thân thiện với môi trường.</>}</p>
          )}

          <ul className="pillars" role="list">
            <li className="pillar" data-reveal="" style={{ '--delay': '.04s' }}>
              <span className="pillar__num" aria-hidden="true"><svg className="icon"><use href="#i-shield" /></svg></span>
              <div><h3>{en ? 'Japanese standards' : 'Chuẩn mực Nhật Bản'}</h3><p>{en ? 'Strict quality control, operated to ISO 9001 & ISO 14001 standards.' : 'Quy trình kiểm soát chất lượng chặt chẽ, vận hành theo tiêu chuẩn ISO 9001 & ISO 14001.'}</p></div>
            </li>
            <li className="pillar" data-reveal="" style={{ '--delay': '.1s' }}>
              <span className="pillar__num" aria-hidden="true"><svg className="icon"><use href="#i-leaf" /></svg></span>
              <div><h3>{en ? 'Green pioneer' : 'Tiên phong xanh'}</h3><p>{en ? 'Binh Duong plant uses 100% green electricity, pioneering CO₂ emission reduction.' : 'Nhà máy Bình Dương sử dụng 100% điện xanh, tiên phong giảm phát thải CO₂.'}</p></div>
            </li>
            <li className="pillar" data-reveal="" style={{ '--delay': '.16s' }}>
              <span className="pillar__num" aria-hidden="true"><svg className="icon"><use href="#i-globe" /></svg></span>
              <div><h3>{en ? 'Nationwide network' : 'Mạng lưới toàn quốc'}</h3><p>{en ? 'A 09-point network: 07 corrugated plants, 01 offset plant and 01 Central region distribution branch.' : 'Mạng lưới 09 điểm: 07 nhà máy gợn sóng, 01 nhà máy offset và 01 chi nhánh phân phối miền Trung.'}</p></div>
            </li>
          </ul>

          {compact ? null : (
            <div className="values" data-reveal="">
              <span className="values__label">{en ? 'Core values' : 'Giá trị cốt lõi'}</span>
              <div className="values__chips">
                {(en ? ['Responsibility', 'Creativity', 'Collaboration', 'Sustainability', 'Discipline', 'Integrity'] : ['Trách nhiệm', 'Sáng tạo', 'Hợp tác', 'Bền vững', 'Kỷ luật', 'Chính trực']).map((v) => <span key={v}>{v}</span>)}
              </div>
            </div>
          )}

          <div className="about__actions" data-reveal="">
            <button className="btn btn--ink" type="button" data-open-modal="aboutModal">{en ? 'Discover our 25-year journey' : 'Khám phá hành trình 25 năm'} <span className="btn__orb"><svg className="icon"><use href="#i-arrow" /></svg></span></button>
            <a className="link-arrow" href={pageHref('#thanh-vien', standalone)}>{en ? 'View member network' : 'Xem mạng lưới thành viên'} <svg className="icon"><use href="#i-arrow" /></svg></a>
          </div>
        </div>
      </div>
    </section>
  );
}
