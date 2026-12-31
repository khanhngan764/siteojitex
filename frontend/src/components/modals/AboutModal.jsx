import { pageHref } from '../../lib/routes.js';
import { useLang } from '../../i18n/index.jsx';

/**
 * Modal hanh trinh 25 nam Ojitex.
 */
export function AboutModal({ standalone = false }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const items = en ? [
    ['2000', 'Ojitex Vietnam Co., Ltd. established', 'Laid the foundation for high-quality carton packaging production to Japanese standards at Bien Hoa II IP, Dong Nai.'],
    ['2006', 'Central region distribution branch opened', 'Expanded the supply system and improved service capacity across the Central region.'],
    ['2015', 'Ojitex Binh Duong factory groundbreaking', 'Invested to expand manufacturing capacity in the South with modern technology lines.'],
    ['2016', 'Binh Duong factory went into operation', 'Became the first factory to use 100% green electricity, pioneering CO₂ emission reduction.'],
    ['2019', 'Bien Hoa factory phase 2 expansion', 'Increased capacity and capability to meet high-tech packaging orders.'],
    ['2021', 'Ojitex Long Thanh factory groundbreaking', 'A strategic step to expand scale and production capacity for the Southern region.'],
    ['2022', 'Long Thanh factory officially operated', 'The most modern plant with fully automated lines, 8-color preprint and jumbo-size packaging.'],
    ['2025', '25th anniversary celebration', 'Theme “Green Legacy – Bright Future” – honoring a quarter-century journey of creating sustainable value.']
  ] : [
    ['2000', 'Thành lập Công ty TNHH Ojitex (Việt Nam)', 'Đặt nền móng cho hoạt động sản xuất bao bì carton chất lượng cao theo tiêu chuẩn Nhật Bản tại KCN Biên Hòa II, Đồng Nai.'],
    ['2006', 'Mở chi nhánh phân phối miền Trung', 'Mở rộng hệ thống cung ứng, nâng cao năng lực phục vụ khách hàng trên toàn khu vực miền Trung.'],
    ['2015', 'Khởi công nhà máy Ojitex Bình Dương', 'Đầu tư mở rộng năng lực sản xuất khu vực phía Nam với dây chuyền công nghệ hiện đại.'],
    ['2016', 'Nhà máy Bình Dương đi vào hoạt động', 'Trở thành nhà máy đầu tiên sử dụng 100% điện xanh, tiên phong giảm phát thải CO₂.'],
    ['2019', 'Mở rộng giai đoạn 2 nhà máy Biên Hòa', 'Gia tăng công suất và năng lực đáp ứng các đơn hàng bao bì kỹ thuật cao.'],
    ['2021', 'Khởi công nhà máy Ojitex Long Thành', 'Bước đi chiến lược mở rộng quy mô và nâng cao năng lực sản xuất cho khu vực phía Nam.'],
    ['2022', 'Nhà máy Long Thành chính thức hoạt động', 'Nhà máy hiện đại nhất với dây chuyền tự động hóa hoàn toàn, in preprint 8 màu và bao bì jumbo size.'],
    ['2025', 'Kỷ niệm 25 năm hoạt động', 'Chủ đề “Green Legacy – Bright Future” – tôn vinh hành trình một phần tư thế kỷ kiến tạo giá trị bền vững.']
  ];

  return (
  <div className="modal" id="aboutModal" aria-hidden="true">
    <div className="modal__backdrop" data-modal-close=""></div>
    <div className="modal__dialog modal__dialog--about" role="dialog" aria-modal="true" aria-labelledby="aboutModalTitle" tabIndex={-1}>
      <button className="modal__close modal__close--light" type="button" data-modal-close="" aria-label={en ? 'Close Ojitex story' : 'Đóng câu chuyện Ojitex'}><svg className="icon"><use href="#i-close" /></svg></button>
      <div className="about-modal__scroll modal__scroll" tabIndex={0} role="region" aria-label={en ? 'Ojitex 25-year journey' : 'Hành trình 25 năm của Ojitex'}>
        <div className="about-modal__head">
          <span className="modal__kicker modal__kicker--lime">{en ? 'The Ojitex journey' : 'Hành trình Ojitex'}</span>
          <h3 id="aboutModalTitle">{en ? <>25 years of <em>creating</em> value</> : <>25 năm <em>kiến tạo</em> giá trị</>}</h3>
          <p>{en ? 'From the first factory in Bien Hoa in 2000 to a network spanning three regions, each milestone is a step forward with customers and the community.' : 'Từ nhà máy đầu tiên tại Biên Hòa năm 2000 đến mạng lưới trải dài ba miền, mỗi dấu mốc là một bước tiến cùng khách hàng và cộng đồng.'}</p>
        </div>
        <ol className="timeline">
          {items.map(([year, title, text]) => (
            <li key={year}><span className="timeline__year">{year}</span><div><h4>{title}</h4><p>{text}</p></div></li>
          ))}
        </ol>
      </div>
      <div className="about-modal__foot">
        <p><svg className="icon"><use href="#i-check" /></svg> ISO 9001 · ISO 14001 · FSC® · SMETA</p>
        <a className="btn btn--lime" href={pageHref('#lien-he', standalone)} data-modal-close="">{en ? 'Connect with Ojitex' : 'Kết nối cùng Ojitex'} <span className="btn__orb btn__orb--ink"><svg className="icon"><use href="#i-arrow" /></svg></span></a>
      </div>
    </div>
  </div>
  );
}
