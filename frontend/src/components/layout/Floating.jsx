import { useLang } from '../../i18n/index.jsx';
import { Magnetic } from '../motion/Magnetic.jsx';

export function Floating() {
  const { t } = useLang();
  return (
  <div className="floating" id="floating" aria-label={t('nav.contact')}>
    <Magnetic strength={0.2}><a className="float-btn float-btn--zalo" href="https://zalo.me/02513835800" target="_blank" rel="noopener" aria-label={t('floating.zalo')}>Zalo</a></Magnetic>
    <Magnetic strength={0.2}><a className="float-btn float-btn--phone" href="tel:02513835800" aria-label={t('floating.call')}><svg className="icon"><use href="#i-phone" /></svg><span className="float-btn__pulse" aria-hidden="true"></span></a></Magnetic>
    <Magnetic strength={0.18}><button className="float-btn float-btn--top" id="backToTop" type="button" aria-label={t('floating.top')}><svg className="icon"><use href="#i-arrow-up" /></svg></button></Magnetic>
  </div>
  );
}
