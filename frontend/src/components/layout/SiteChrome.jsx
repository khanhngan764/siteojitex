import { SvgSprite } from './SvgSprite.jsx';
import { Topbar } from './Topbar.jsx';
import { SiteHeader } from './SiteHeader.jsx';
import { MobileMenu } from './MobileMenu.jsx';
import { Footer } from './Footer.jsx';
import { Floating } from './Floating.jsx';
import { ProductModal } from '../modals/ProductModal.jsx';
import { AboutModal } from '../modals/AboutModal.jsx';
import { NewsModal } from '../modals/NewsModal.jsx';
import { Toast } from '../ui/Toast.jsx';
import { useLang } from '../../i18n/index.jsx';

/**
 * Persistent site shell: utility bar, header, mobile menu, footer, floating
 * actions, modals and toast. It stays mounted across client-side route
 * changes so only `<main>` swaps content (no header/footer flicker, no
 * re-layout of the page chrome while navigating).
 */
export function SiteChrome({ route, children }) {
  const { t } = useLang();
  const standalone = route.standalone;
  const activeNav = route.activeNav;

  return (
    <>
      <SvgSprite />
      <div className="scroll-progress" aria-hidden="true">
        <span className="scroll-progress__bar" id="scrollProgressBar"></span>
      </div>
      <a className="skip-link" href="#main">{t('skip')}</a>
      <Topbar />
      <SiteHeader standalone={standalone} activeNav={activeNav} />
      <MobileMenu standalone={standalone} activeNav={activeNav} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer standalone={standalone} />
      <Floating />
      <ProductModal standalone={standalone} />
      <AboutModal standalone={standalone} />
      <NewsModal />
      <Toast />
    </>
  );
}
