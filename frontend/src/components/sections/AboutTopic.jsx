import { useEffect, useRef } from 'react';
import { ABOUT_SUBMENU, aboutSubHref, resolveAboutSub } from '../../lib/routes.js';
import { useLang } from '../../i18n/index.jsx';
import { useRouteLocation } from '../../lib/routeContext.jsx';

const TIMELINE_VI = [
  { year: '2000', title: 'Thành lập Công ty TNHH Ojitex (Việt Nam)', text: 'Đặt nền móng cho hoạt động sản xuất bao bì carton chất lượng cao theo tiêu chuẩn Nhật Bản tại KCN Biên Hòa II, Đồng Nai.' },
  { year: '2006', title: 'Mở chi nhánh phân phối miền Trung', text: 'Mở rộng hệ thống cung ứng, nâng cao năng lực phục vụ khách hàng trên toàn khu vực miền Trung.' },
  { year: '2015', title: 'Khởi công nhà máy Ojitex Bình Dương', text: 'Đầu tư mở rộng năng lực sản xuất khu vực phía Nam với dây chuyền công nghệ hiện đại.' },
  { year: '2016', title: 'Nhà máy Bình Dương đi vào hoạt động', text: 'Trở thành nhà máy đầu tiên sử dụng 100% điện xanh, tiên phong giảm phát thải CO₂.' },
  { year: '2019', title: 'Mở rộng giai đoạn 2 nhà máy Biên Hòa', text: 'Gia tăng công suất và năng lực đáp ứng các đơn hàng bao bì kỹ thuật cao.' },
  { year: '2021', title: 'Khởi công nhà máy Ojitex Long Thành', text: 'Bước đi chiến lược mở rộng quy mô và nâng cao năng lực sản xuất cho khu vực phía Nam.' },
  { year: '2022', title: 'Nhà máy Long Thành chính thức hoạt động', text: 'Nhà máy hiện đại nhất với dây chuyền tự động hóa hoàn toàn, in preprint 8 màu và bao bì jumbo size.' },
  { year: '2025', title: 'Kỷ niệm 25 năm hoạt động', text: 'Chủ đề “Green Legacy – Bright Future” – tôn vinh hành trình một phần tư thế kỷ kiến tạo giá trị bền vững.' }
];
const TIMELINE_EN = [
  { year: '2000', title: 'Ojitex Vietnam Co., Ltd. established', text: 'Laid the foundation for high-quality carton packaging production to Japanese standards at Bien Hoa II IP, Dong Nai.' },
  { year: '2006', title: 'Central region distribution branch opened', text: 'Expanded the supply system and improved service capacity across the Central region.' },
  { year: '2015', title: 'Ojitex Binh Duong factory groundbreaking', text: 'Invested to expand manufacturing capacity in the South with modern technology lines.' },
  { year: '2016', title: 'Binh Duong factory went into operation', text: 'Became the first factory to use 100% green electricity, pioneering CO₂ emission reduction.' },
  { year: '2019', title: 'Bien Hoa factory phase 2 expansion', text: 'Increased capacity and capability to meet high-tech packaging orders.' },
  { year: '2021', title: 'Ojitex Long Thanh factory groundbreaking', text: 'A strategic step to expand scale and production capacity for the Southern region.' },
  { year: '2022', title: 'Long Thanh factory officially operated', text: 'The most modern plant with fully automated lines, 8-color preprint and jumbo-size packaging.' },
  { year: '2025', title: '25th anniversary celebration', text: 'Theme “Green Legacy – Bright Future” – honoring a quarter-century journey of creating sustainable value.' }
];

const VALUES_VI = [
  { name: 'Trách nhiệm', desc: 'Cam kết chất lượng và an toàn trong từng giải pháp bao bì, đồng hành lâu dài cùng khách hàng.' },
  { name: 'Sáng tạo', desc: 'Không ngừng cải tiến thiết kế, vật liệu và quy trình để tạo ra giải pháp tối ưu.' },
  { name: 'Hợp tác', desc: 'Lắng nghe và phối hợp chặt chẽ để cùng khách hàng giải quyết bài toán đóng gói thực tế.' },
  { name: 'Bền vững', desc: 'Ưu tiên vật liệu, năng lượng và quy trình thân thiện môi trường theo tinh thần “Green Legacy”.' },
  { name: 'Kỷ luật', desc: 'Vận hành theo chuẩn mực Nhật Bản, đảm bảo tính ổn định và chính xác trong sản xuất.' },
  { name: 'Chính trực', desc: 'Minh bạch, nhất quán và đáng tin cậy trong mọi cam kết với đối tác và cộng đồng.' }
];
const VALUES_EN = [
  { name: 'Responsibility', desc: 'Committed to quality and safety in every packaging solution, partnering with customers for the long term.' },
  { name: 'Creativity', desc: 'Continuously improving designs, materials, and processes to create optimal solutions.' },
  { name: 'Collaboration', desc: 'Listening and working closely with customers to solve real packaging challenges.' },
  { name: 'Sustainability', desc: 'Prioritizing eco-friendly materials, energy, and processes in the spirit of “Green Legacy”.' },
  { name: 'Discipline', desc: 'Operating to Japanese standards, ensuring stability and precision in manufacturing.' },
  { name: 'Integrity', desc: 'Transparent, consistent, and trustworthy in every commitment to partners and the community.' }
];

const CERTS_VI = [
  { name: 'ISO 9001', desc: 'Hệ thống quản lý chất lượng, đảm bảo quy trình sản xuất ổn định và nhất quán.' },
  { name: 'ISO 14001', desc: 'Hệ thống quản lý môi trường, hướng tới sản xuất xanh và giảm tác động môi trường.' },
  { name: 'FSC®', desc: 'Truy xuất nguồn gốc nguyên liệu có trách nhiệm, hỗ trợ chuỗi cung ứng bền vững.' },
  { name: 'SMETA', desc: 'Đánh giá trách nhiệm xã hội trong kinh doanh, hướng tới môi trường làm việc an toàn và minh bạch.' }
];
const CERTS_EN = [
  { name: 'ISO 9001', desc: 'Quality management system ensuring stable and consistent production processes.' },
  { name: 'ISO 14001', desc: 'Environmental management system toward greener production and reduced environmental impact.' },
  { name: 'FSC®', desc: 'Responsible material sourcing traceability, supporting a sustainable supply chain.' },
  { name: 'SMETA', desc: 'Social responsibility assessment in business, toward a safe and transparent workplace.' }
];

export function AboutTopic() {
  const rootRef = useRef(null);
  const { lang } = useLang();
  const en = lang === 'en';
  /* Reactive to in-app query navigation (`/gioi-thieu?muc=…`): the router
     updates the location context in place instead of remounting the page. */
  const location = useRouteLocation();
  const slug = resolveAboutSub(location ? location.search : '');

  const active = ABOUT_SUBMENU.find((item) => item.slug === slug) || ABOUT_SUBMENU[0];
  const labels = {
    'gioi-thieu-chung': en ? 'Overview' : 'Giới thiệu chung',
    'lich-su-hinh-thanh': en ? 'Our History' : 'Lịch sử hình thành',
    'su-menh-tam-nhin': en ? 'Mission & Vision' : 'Sứ mệnh, tầm nhìn',
    'gia-tri-cot-loi': en ? 'Core Values' : 'Giá trị cốt lõi',
    'chung-nhan': en ? 'Certifications' : 'Chứng nhận đạt được'
  };

  useEffect(() => {
    if (slug === 'gioi-thieu-chung') return;
    const root = rootRef.current;
    if (!root) return;
    const id = window.setTimeout(() => {
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }, 120);
    return () => window.clearTimeout(id);
  }, [slug]);

  return (
    <section className="section about-topic" aria-labelledby="about-topic-title" ref={rootRef}>
      <div className="container">
        <div className="section-head" data-reveal="">
          <span className="kicker"><span className="kicker__num">01</span> {en ? 'About content' : 'Nội dung giới thiệu'}</span>
          <h2 className="section-title" id="about-topic-title">{en ? <>Learn about <em>Ojitex</em> by topic.</> : <>Tìm hiểu <em>Ojitex</em> theo từng nội dung.</>}</h2>
          <p className="section-desc">{en ? 'Select a topic to view detailed information about Ojitex Vietnam.' : 'Chọn mục bạn quan tâm để xem thông tin chi tiết về Ojitex Việt Nam.'}</p>
        </div>

        <div className="about-topic__tabs" data-reveal="" role="tablist" aria-label={en ? 'About topics' : 'Nội dung giới thiệu'}>
          {ABOUT_SUBMENU.map((item) => (
            <a
              key={item.slug}
              href={aboutSubHref(item.slug)}
              role="tab"
              aria-selected={item.slug === active.slug ? 'true' : 'false'}
              className={item.slug === active.slug ? 'about-topic__tab is-active' : 'about-topic__tab'}
            >
              {labels[item.slug] || item.label}
            </a>
          ))}
        </div>

        <div className="about-topic__panel" data-reveal="">
          {active.slug === 'gioi-thieu-chung' && (
            <div className="about-topic__content">
              <p className="about-topic__eyebrow">{labels['gioi-thieu-chung']}</p>
              <h3>{en ? 'Ojitex Vietnam Co., Ltd.' : 'Công ty TNHH Ojitex (Việt Nam)'}</h3>
              <p>{en ? <>Ojitex Vietnam is a <strong>100% Japan-invested</strong> company and a member of Oji Holdings – a paper and packaging group with over 150 years of history. Since 2000 in Bien Hoa, we have continuously expanded our manufacturing capability to serve food, electronics, garment, and consumer goods industries.</> : <>Ojitex Việt Nam là doanh nghiệp <strong>100% vốn Nhật Bản</strong>, thành viên của Tập đoàn Oji Holdings - tập đoàn giấy và bao bì lâu đời với hơn 150 năm lịch sử. Từ năm 2000 tại Biên Hòa, chúng tôi không ngừng mở rộng năng lực sản xuất để phục vụ các ngành thực phẩm, điện tử, may mặc và hàng tiêu dùng.</>}</p>
              <p>{en ? <>With the philosophy <em>“We don’t just make cartons – we create optimal packaging solutions”</em>, Ojitex pioneers automation, green energy, and eco-friendly materials, delivering sustainable, safe, and efficient packaging for customers.</> : <>Với triết lý <em>“Không chỉ sản xuất thùng carton - chúng tôi tạo ra giải pháp bao bì tối ưu”</em>, Ojitex tiên phong ứng dụng tự động hóa, năng lượng xanh và vật liệu thân thiện với môi trường, mang đến bao bì bền vững, an toàn và hiệu quả cho khách hàng.</>}</p>
            </div>
          )}

          {active.slug === 'lich-su-hinh-thanh' && (
            <div className="about-topic__content">
              <p className="about-topic__eyebrow">{labels['lich-su-hinh-thanh']}</p>
              <h3>{en ? 'The development journey of Ojitex in Vietnam' : 'Hành trình phát triển của Ojitex tại Việt Nam'}</h3>
              <ol className="about-topic__timeline">
                {(en ? TIMELINE_EN : TIMELINE_VI).map((item) => (
                  <li key={item.year}>
                    <span className="about-topic__year">{item.year}</span>
                    <div>
                      <h4>{item.title}</h4>
                      <p>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {active.slug === 'su-menh-tam-nhin' && (
            <div className="about-topic__content">
              <p className="about-topic__eyebrow">{labels['su-menh-tam-nhin']}</p>
              <h3>Green Legacy – Bright Future</h3>
              <div className="about-topic__mv">
                <article className="about-topic__mv-card">
                  <span className="about-topic__mv-label">{en ? 'Mission' : 'Sứ mệnh'}</span>
                  <p>{en ? 'Create high-quality packaging solutions to Japanese standards, protect goods, optimize operations, and help elevate Vietnamese brands with dedication and responsibility.' : 'Kiến tạo giải pháp bao bì chất lượng cao theo chuẩn mực Nhật Bản, bảo vệ hàng hóa, tối ưu vận hành và góp phần nâng tầm thương hiệu của khách hàng Việt Nam bằng sự tận tâm và trách nhiệm.'}</p>
                </article>
                <article className="about-topic__mv-card">
                  <span className="about-topic__mv-label">{en ? 'Vision' : 'Tầm nhìn'}</span>
                  <p>{en ? 'Become the leading trusted sustainable packaging partner in Vietnam, pioneering technology, green energy, and eco-friendly materials for a greener future.' : 'Trở thành đối tác bao bì bền vững được tin chọn hàng đầu tại Việt Nam, tiên phong trong ứng dụng công nghệ, năng lượng xanh và vật liệu thân thiện môi trường vì một tương lai xanh hơn.'}</p>
                </article>
              </div>
            </div>
          )}

          {active.slug === 'gia-tri-cot-loi' && (
            <div className="about-topic__content">
              <p className="about-topic__eyebrow">{labels['gia-tri-cot-loi']}</p>
              <h3>{en ? 'Values that guide every action at Ojitex' : 'Những giá trị định hướng mọi hành động của Ojitex'}</h3>
              <div className="about-topic__values">
                {(en ? VALUES_EN : VALUES_VI).map((item) => (
                  <article className="about-topic__value" key={item.name}>
                    <h4>{item.name}</h4>
                    <p>{item.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {active.slug === 'chung-nhan' && (
            <div className="about-topic__content">
              <p className="about-topic__eyebrow">{labels['chung-nhan']}</p>
              <h3>{en ? 'Operating standards and sustainability commitment' : 'Chuẩn mực vận hành và cam kết bền vững'}</h3>
              <div className="about-topic__certs">
                {(en ? CERTS_EN : CERTS_VI).map((item) => (
                  <article className="about-topic__cert" key={item.name}>
                    <div className="about-topic__cert-mark" aria-hidden="true">
                      <svg className="icon"><use href="#i-check" /></svg>
                    </div>
                    <div>
                      <h4>{item.name}</h4>
                      <p>{item.desc}</p>
                    </div>
                  </article>
                ))}
              </div>
              <p className="about-topic__note">{en ? 'These certifications are applied in Ojitex management and operations to ensure quality, environmental responsibility, and social accountability.' : 'Các chứng nhận được áp dụng trong hệ thống quản lý và vận hành của Ojitex nhằm đảm bảo chất lượng, môi trường và trách nhiệm xã hội.'}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
