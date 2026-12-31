import { pageHref } from '../../lib/routes.js';
import { useLang } from '../../i18n/index.jsx';
import { Magnetic } from '../motion/Magnetic.jsx';

const EXPLORE_LINKS = [
  { key: 'nav.home', href: '/' },
  { key: 'nav.about', href: '/gioi-thieu' },
  { key: 'nav.products', href: '/san-pham' },
  { key: 'nav.members', href: '/thanh-vien' },
  { key: 'nav.news', href: '/tin-tuc' },
  { key: 'nav.contact', href: '/lien-he' }
];

export function Footer({ standalone = false }) {
  const { t, lang } = useLang();
  const isEn = lang === 'en';
  const explore = EXPLORE_LINKS.map((link) => ({ label: t(link.key), href: link.href }));

  return (
  <footer className="footer">
    <div className="container footer__top">
      <div className="footer__brand">
        <a className="brand brand--light" href={pageHref('#trang-chu', standalone)} aria-label={t('brand.aria')}>
          <img className="brand__mark" src="/assets/images/ojitex-mark.png" alt="" width="48" height="48" />
          <span className="brand__text"><span className="brand__name">OJITEX</span><span className="brand__sub">VIETNAM <i></i> SINCE 2000</span></span>
        </a>
        <p>{t('footer.about')}</p>
        <div className="socials" aria-label={isEn ? 'Ojitex social channels' : 'Kênh truyền thông Ojitex'}>
          <Magnetic strength={0.25}><a href="https://facebook.com/" target="_blank" rel="noopener" aria-label="Facebook Ojitex"><svg className="icon icon--fill"><use href="#i-facebook" /></svg></a></Magnetic>
          <Magnetic strength={0.25}><a href="https://www.youtube.com/" target="_blank" rel="noopener" aria-label="YouTube Ojitex"><svg className="icon icon--fill"><use href="#i-youtube" /></svg></a></Magnetic>
          <Magnetic strength={0.25}><a className="socials__text" href="https://zalo.me/02513835800" target="_blank" rel="noopener" aria-label="Zalo Ojitex">Zalo</a></Magnetic>
          <Magnetic strength={0.25}><a href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn Ojitex"><svg className="icon icon--fill"><use href="#i-linkedin" /></svg></a></Magnetic>
        </div>
      </div>

      <div className="footer__col">
        <h4>{t('footer.explore')}</h4>
        <ul>
          {explore.map((link) => (
            <li key={link.href}><a href={link.href}>{link.label}</a></li>
          ))}
        </ul>
      </div>

      <div className="footer__col">
        <h4>{t('footer.solutions')}</h4>
        <ul>
          <li><button type="button" className="footer-link" data-open-product="rsc">{isEn ? 'RSC carton box' : 'Thùng carton RSC'}</button></li>
          <li><button type="button" className="footer-link" data-open-product="display">{isEn ? 'Easy Display' : 'Easy Display'}</button></li>
          <li><button type="button" className="footer-link" data-open-product="heavy">{isEn ? 'Heavy-duty corrugated pallet' : 'Pallet carton chịu lực'}</button></li>
          <li><button type="button" className="footer-link" data-open-product="flute-ab">{isEn ? 'AB Flute Sheet' : 'Tấm sóng AB'}</button></li>
          <li><a href="https://ojitex.com.vn/vn/tuyen-dung.html" target="_blank" rel="noopener">{t('topbar.careers')} <svg className="icon"><use href="#i-arrow-up-right" /></svg></a></li>
        </ul>
      </div>

      <div className="footer__col footer__col--contact">
        <h4>{t('footer.contact')}</h4>
        <ul className="footer__contact">
          <li><svg className="icon"><use href="#i-pin" /></svg><span>{isEn ? 'No. 12, Road 9A, Bien Hoa II IP, Tran Bien Ward, Dong Nai, Vietnam' : 'Số 12, Đường 9A, KCN Biên Hòa II, P. Trấn Biên, TP. Đồng Nai'}</span></li>
          <li><svg className="icon"><use href="#i-phone" /></svg><a href="tel:02513835800">02513 835 800</a></li>
          <li><svg className="icon"><use href="#i-mail" /></svg><a href="mailto:info@ojitex.com.vn">info@ojitex.com.vn</a></li>
          <li><svg className="icon"><use href="#i-clock" /></svg><span>{isEn ? 'Monday – Friday: 08:00 – 17:00' : 'Thứ Hai – Thứ Sáu: 08:00 – 17:00'}</span></li>
        </ul>
      </div>
    </div>

    <div className="container footer__bottom">
      <p>{isEn ? '© 2026 Ojitex Vietnam Co., Ltd. All rights reserved.' : '© 2026 Công ty TNHH Ojitex (Việt Nam). Bảo lưu mọi quyền.'}</p>
      <p>{isEn ? 'Static preview website version' : 'Bản xem trước giao diện website tĩnh'} <span>·</span> <a href={standalone ? '#' : '#trang-chu'} data-scroll-top={standalone ? '' : undefined}>{isEn ? 'Back to top' : 'Về đầu trang'} <svg className="icon"><use href="#i-arrow-up" /></svg></a></p>
    </div>
  </footer>
  );
}
