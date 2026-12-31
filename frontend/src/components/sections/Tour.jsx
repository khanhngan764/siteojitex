import { useLang } from '../../i18n/index.jsx';

export function Tour() {
  const { lang } = useLang();
  const en = lang === 'en';
  const slides = [
    { tag: en ? 'Origins · Bien Hoa' : 'Khởi nguồn · Biên Hòa', title: en ? 'Where the journey began' : 'Nơi hành trình bắt đầu', text: en ? 'Since 2000, the Bien Hoa factory has laid the foundation for Ojitex Vietnam – where every packaging solution begins with dedication.' : 'Từ năm 2000, nhà máy Biên Hòa đặt nền móng cho Ojitex Việt Nam – nơi mọi giải pháp bao bì bắt đầu từ sự chỉn chu.', label: en ? '1 / 6: Where the journey began' : '1 / 6: Nơi hành trình bắt đầu' },
    { tag: en ? 'Manufacturing · Bien Hoa' : 'Sản xuất · Biên Hòa', title: en ? 'The rhythm of the machines' : 'Nhịp chạy của những cỗ máy', text: en ? 'Modern corrugator lines run reliably, creating a solid foundation for every carton box.' : 'Dây chuyền sóng carton hiện đại vận hành bền bỉ, tạo nền tảng chắc chắn cho mọi loại thùng carton.', label: en ? '2 / 6: The rhythm of the machines' : '2 / 6: Nhịp chạy của những cỗ máy' },
    { tag: en ? 'Printing technology' : 'Công nghệ in', title: en ? 'Color precision in every detail' : 'Sắc màu chuẩn từng chi tiết', text: en ? 'High-tech preprint and flexo systems reproduce brand colors vividly and consistently on every corrugated layer.' : 'Hệ thống preprint và in flexo công nghệ cao tái hiện màu sắc thương hiệu sắc nét, đồng đều trên từng lớp sóng.', label: en ? '3 / 6: Color precision in every detail' : '3 / 6: Sắc màu chuẩn từng chi tiết' },
    { tag: en ? 'Automation' : 'Tự động hóa', title: en ? 'Precision in every movement' : 'Chính xác trong từng chuyển động', text: en ? 'Robots and automated packing lines help Ojitex operate stably, increase productivity, and keep quality consistent.' : 'Robot và dây chuyền đóng gói tự động giúp Ojitex vận hành ổn định, tăng năng suất và giữ chất lượng đồng đều.', label: en ? '4 / 6: Precision in every movement' : '4 / 6: Chính xác trong từng chuyển động' },
    { tag: en ? 'A vision · Long Thanh' : 'Vươn tầm · Long Thành', title: en ? 'The factory of the future' : 'Nhà máy của tương lai', text: en ? 'On an 80,000 m² site, Long Thanh factory runs fully automated with a capacity of 120 million m²/year.' : 'Trên diện tích 80.000 m², nhà máy Long Thành vận hành tự động hóa toàn diện với công suất 120 triệu m²/năm.', label: en ? '5 / 6: The factory of the future' : '5 / 6: Nhà máy của tương lai' },
    { tag: en ? 'People · 25 years' : 'Con người · 25 năm', title: en ? 'One journey, one family' : 'Một hành trình, một gia đình', text: en ? 'Ojitex people continue the "Green Legacy – Bright Future" story with unity, creativity, and responsibility.' : 'Những người Ojitex viết tiếp câu chuyện “Green Legacy – Bright Future” bằng sự đoàn kết, sáng tạo và trách nhiệm.', label: en ? '6 / 6: One journey, one family' : '6 / 6: Một hành trình, một gia đình' }
  ];
  const thumbNames = en ? ['Origins', 'Manufacturing', 'Printing', 'Automation', 'Long Thanh', 'People'] : ['Khởi nguồn', 'Sản xuất', 'Công nghệ in', 'Tự động hóa', 'Long Thành', 'Con người'];

  return (
    <section className="section tour is-tour-paused" id="khoanh-khac" aria-labelledby="tour-title">
      <div className="tour__deco" aria-hidden="true">
        <span className="tour__blob"></span>
        <svg className="tour__wave" viewBox="0 0 520 240" fill="none">
          <path d="M2 24c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 54c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 84c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 114c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 144c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 174c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 204c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="container">
        <div className="tour__head">
          <div className="section-head section-head--left" data-reveal="">
            <span className="kicker tour__kicker"><span className="kicker__icon"><svg className="icon" aria-hidden="true"><use href="#i-camera" /></svg></span> {en ? 'Ojitex moments' : 'Khoảnh khắc Ojitex'}</span>
            <h2 className="section-title" id="tour-title">{en ? <>Every moment,<br /><em>a point of pride.</em></> : <>Mỗi khoảnh khắc,<br /><em>một niềm tự hào.</em></>}</h2>
          </div>
          <div className="tour__intro" data-reveal="" style={{ '--delay': '.08s' }}>
            <p>{en ? <>From the warm hum of corrugator lines to joyful Ojitex family moments – every frame tells a story of <strong>technology, people, and green aspiration</strong>.</> : <>Từ nhịp chạy ấm của dây chuyền sóng carton đến khoảnh khắc sum vầy bên gia đình Ojitex – mỗi khung hình kể một phần câu chuyện về <strong>công nghệ, con người và khát vọng xanh</strong>.</>}</p>
            <div className="tour__meta">
              <span><svg className="icon" aria-hidden="true"><use href="#i-spark" /></svg> {en ? '06 moments' : '06 khoảnh khắc'}</span>
              <span><svg className="icon" aria-hidden="true"><use href="#i-camera" /></svg> {en ? 'Real photos at Ojitex' : 'Hình ảnh thực tế tại Ojitex'}</span>
            </div>
          </div>
        </div>

        <div className="tour__shell" data-reveal="" style={{ '--delay': '.12s' }}>
          <div className="tour__carousel is-paused" id="ojitexCarousel" role="region" aria-roledescription="carousel" aria-label={en ? 'Ojitex Vietnam image gallery' : 'Thư viện hình ảnh Ojitex Việt Nam'} tabIndex={0}>
            <div className="tour__frame" id="tourFrame">
              <div className="tour__viewport" id="tourViewport" aria-live="off">

                <div className="tour-slide is-active" role="group" aria-roledescription="slide" aria-label={slides[0].label} data-slide="0">
                  <figure className="tour-slide__figure">
                    <img src="/assets/images/carousel-bien-hoa.webp" alt={en ? 'Aerial view of Ojitex Bien Hoa factory seen from the front gate' : 'Toàn cảnh nhà máy Ojitex Biên Hòa nhìn từ vườn hoa trước cổng'} width="1600" height="900" style={{ '--pos': '50% 56%', '--pos-m': '28% 56%' }} decoding="async" fetchPriority="high" />
                  </figure>
                  <span className="tour-slide__shade" aria-hidden="true"></span>
                  <div className="tour-slide__caption">
                    <span className="tour-slide__tag"><i aria-hidden="true"></i> {slides[0].tag}</span>
                    <h3>{slides[0].title}</h3>
                    <p>{slides[0].text}</p>
                  </div>
                </div>

                <div className="tour-slide" role="group" aria-roledescription="slide" aria-label={slides[1].label} aria-hidden="true" data-slide="1">
                  <figure className="tour-slide__figure">
                    <img src="/assets/images/carousel-corrugator.webp" alt={en ? 'Modern corrugator production line inside Ojitex factory' : 'Dây chuyền sản xuất sóng carton hiện đại trong nhà xưởng Ojitex'} width="1600" height="900" style={{ '--pos': '50% 50%' }} loading="lazy" decoding="async" />
                  </figure>
                  <span className="tour-slide__shade" aria-hidden="true"></span>
                  <div className="tour-slide__caption">
                    <span className="tour-slide__tag"><i aria-hidden="true"></i> {slides[1].tag}</span>
                    <h3>{slides[1].title}</h3>
                    <p>{slides[1].text}</p>
                  </div>
                </div>

                <div className="tour-slide" role="group" aria-roledescription="slide" aria-label={slides[2].label} aria-hidden="true" data-slide="2">
                  <figure className="tour-slide__figure">
                    <img src="/assets/images/carousel-preprint.webp" alt={en ? 'Ojitex high-tech preprint and flexo printing system' : 'Hệ thống máy in preprint và flexo công nghệ cao của Ojitex'} width="1600" height="900" style={{ '--pos': '50% 54%', '--pos-m': '34% 54%' }} loading="lazy" decoding="async" />
                  </figure>
                  <span className="tour-slide__shade" aria-hidden="true"></span>
                  <div className="tour-slide__caption">
                    <span className="tour-slide__tag"><i aria-hidden="true"></i> {slides[2].tag}</span>
                    <h3>{slides[2].title}</h3>
                    <p>{slides[2].text}</p>
                  </div>
                </div>

                <div className="tour-slide" role="group" aria-roledescription="slide" aria-label={slides[3].label} aria-hidden="true" data-slide="3">
                  <figure className="tour-slide__figure">
                    <img src="/assets/images/carousel-robot.webp" alt={en ? 'Robotic arm automatically stacking cartons in Ojitex factory' : 'Cánh tay robot tự động gấp xếp thùng carton trong nhà máy Ojitex'} width="1600" height="900" style={{ '--pos': '58% 50%', '--pos-m': '92% 50%' }} loading="lazy" decoding="async" />
                  </figure>
                  <span className="tour-slide__shade" aria-hidden="true"></span>
                  <div className="tour-slide__caption">
                    <span className="tour-slide__tag"><i aria-hidden="true"></i> {slides[3].tag}</span>
                    <h3>{slides[3].title}</h3>
                    <p>{slides[3].text}</p>
                  </div>
                </div>

                <div className="tour-slide" role="group" aria-roledescription="slide" aria-label={slides[4].label} aria-hidden="true" data-slide="4">
                  <figure className="tour-slide__figure">
                    <img src="/assets/images/carousel-long-thanh.webp" alt={en ? 'Aerial view of Ojitex Long Thanh 80,000 m² factory' : 'Toàn cảnh nhà máy Ojitex Long Thành rộng 80.000 m² nhìn từ trên cao'} width="1600" height="900" style={{ '--pos': '50% 56%' }} loading="lazy" decoding="async" />
                  </figure>
                  <span className="tour-slide__shade" aria-hidden="true"></span>
                  <div className="tour-slide__caption">
                    <span className="tour-slide__tag"><i aria-hidden="true"></i> {slides[4].tag}</span>
                    <h3>{slides[4].title}</h3>
                    <p>{slides[4].text}</p>
                  </div>
                </div>

                <div className="tour-slide" role="group" aria-roledescription="slide" aria-label={slides[5].label} aria-hidden="true" data-slide="5">
                  <figure className="tour-slide__figure">
                    <img src="/assets/images/carousel-25-years.webp" alt={en ? 'Ojitex team drum performance at 25th anniversary celebration' : 'Đội ngũ Ojitex biểu diễn đánh trống tại lễ kỷ niệm 25 năm hoạt động'} width="1600" height="900" style={{ '--pos': '50% 46%' }} loading="lazy" decoding="async" />
                  </figure>
                  <span className="tour-slide__shade" aria-hidden="true"></span>
                  <div className="tour-slide__caption">
                    <span className="tour-slide__tag"><i aria-hidden="true"></i> {slides[5].tag}</span>
                    <h3>{slides[5].title}</h3>
                    <p>{slides[5].text}</p>
                  </div>
                </div>

              </div>

              <div className="tour__nav" role="group" aria-label={en ? 'Slideshow controls' : 'Điều khiển trình chiếu'}>
                <span className="tour__count" aria-hidden="true"><strong id="tourCurrent">01</strong><span>/ 06</span></span>
                <button className="tour-btn" id="tourPrev" type="button" aria-label={en ? 'Previous image' : 'Xem ảnh trước'} aria-controls="tourViewport" title={en ? 'Previous image' : 'Ảnh trước'}>
                  <svg className="icon" aria-hidden="true"><use href="#i-chevron-left" /></svg>
                </button>
                <button className="tour-btn tour-btn--toggle" id="tourToggle" type="button" aria-label={en ? 'Pause auto slideshow' : 'Tạm dừng tự động trình chiếu'} aria-controls="tourViewport" title={en ? 'Pause auto slideshow' : 'Tạm dừng tự động trình chiếu'}>
                  <svg className="icon tour-icon-pause" aria-hidden="true"><use href="#i-pause" /></svg>
                  <svg className="icon tour-icon-play" aria-hidden="true"><use href="#i-play" /></svg>
                </button>
                <button className="tour-btn" id="tourNext" type="button" aria-label={en ? 'Next image' : 'Xem ảnh tiếp theo'} aria-controls="tourViewport" title={en ? 'Next image' : 'Ảnh tiếp theo'}>
                  <svg className="icon" aria-hidden="true"><use href="#i-chevron-right" /></svg>
                </button>
              </div>
            </div>

            <div className="tour-dock" id="tourDock" role="group" aria-label={en ? 'Choose image to view' : 'Chọn ảnh muốn xem'}>
              <button className="tour-thumb is-active" type="button" data-tour-go="0" aria-label={(en ? 'View image 1: ' : 'Xem ảnh 1: ') + thumbNames[0]} aria-controls="tourViewport" aria-current="true">
                <span className="tour-thumb__media"><img src="/assets/images/carousel-bien-hoa.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" /><span className="tour-thumb__bar" aria-hidden="true"><i></i></span></span>
                <span className="tour-thumb__meta"><span className="tour-thumb__num">01</span><span className="tour-thumb__name">{thumbNames[0]}</span></span>
              </button>
              <button className="tour-thumb" type="button" data-tour-go="1" aria-label={(en ? 'View image 2: ' : 'Xem ảnh 2: ') + thumbNames[1]} aria-controls="tourViewport">
                <span className="tour-thumb__media"><img src="/assets/images/carousel-corrugator.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" /><span className="tour-thumb__bar" aria-hidden="true"><i></i></span></span>
                <span className="tour-thumb__meta"><span className="tour-thumb__num">02</span><span className="tour-thumb__name">{thumbNames[1]}</span></span>
              </button>
              <button className="tour-thumb" type="button" data-tour-go="2" aria-label={(en ? 'View image 3: ' : 'Xem ảnh 3: ') + thumbNames[2]} aria-controls="tourViewport">
                <span className="tour-thumb__media"><img src="/assets/images/carousel-preprint.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" /><span className="tour-thumb__bar" aria-hidden="true"><i></i></span></span>
                <span className="tour-thumb__meta"><span className="tour-thumb__num">03</span><span className="tour-thumb__name">{thumbNames[2]}</span></span>
              </button>
              <button className="tour-thumb" type="button" data-tour-go="3" aria-label={(en ? 'View image 4: ' : 'Xem ảnh 4: ') + thumbNames[3]} aria-controls="tourViewport">
                <span className="tour-thumb__media"><img src="/assets/images/carousel-robot.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" /><span className="tour-thumb__bar" aria-hidden="true"><i></i></span></span>
                <span className="tour-thumb__meta"><span className="tour-thumb__num">04</span><span className="tour-thumb__name">{thumbNames[3]}</span></span>
              </button>
              <button className="tour-thumb" type="button" data-tour-go="4" aria-label={(en ? 'View image 5: ' : 'Xem ảnh 5: ') + thumbNames[4]} aria-controls="tourViewport">
                <span className="tour-thumb__media"><img src="/assets/images/carousel-long-thanh.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" /><span className="tour-thumb__bar" aria-hidden="true"><i></i></span></span>
                <span className="tour-thumb__meta"><span className="tour-thumb__num">05</span><span className="tour-thumb__name">{thumbNames[4]}</span></span>
              </button>
              <button className="tour-thumb" type="button" data-tour-go="5" aria-label={(en ? 'View image 6: ' : 'Xem ảnh 6: ') + thumbNames[5]} aria-controls="tourViewport">
                <span className="tour-thumb__media"><img src="/assets/images/carousel-25-years.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" /><span className="tour-thumb__bar" aria-hidden="true"><i></i></span></span>
                <span className="tour-thumb__meta"><span className="tour-thumb__num">06</span><span className="tour-thumb__name">{thumbNames[5]}</span></span>
              </button>
            </div>
          </div>
        </div>

        <p className="sr-only" id="tourAnnouncer" role="status" aria-live="polite" aria-atomic="true"></p>

        <div className="tour__foot" data-reveal="">
          <p className="tour__status" id="tourStatus" aria-live="polite"><span className="tour__status-dot" aria-hidden="true"></span><span id="tourStatusText">{en ? 'Paused · Press play to continue' : 'Đã tạm dừng · Nhấn phát để xem tiếp'}</span></p>
          <p className="tour__tip">
            <span className="tour__tip-desktop"><kbd>←</kbd><kbd>→</kbd> {en ? 'switch images' : 'chuyển ảnh'} <span aria-hidden="true">·</span> {en ? 'Hover to pause' : 'Rê chuột để tạm dừng'}</span>
            <span className="tour__tip-mobile">{en ? 'Swipe horizontally to see more' : 'Vuốt ngang trên ảnh để xem tiếp'}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
