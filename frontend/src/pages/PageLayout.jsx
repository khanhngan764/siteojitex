import { useEffect, useLayoutEffect, useRef } from 'react';
import { sendContact } from '../api/client.js';
import { useLang } from '../i18n/index.jsx';
import { initOverlays } from '../features/overlays.js';
import { initCatalog } from '../features/catalog.js';
import { initNews } from '../features/news.js';
import { initMembers } from '../features/members.js';
import { initContact } from '../features/contact.js';
import { initReveal } from '../features/reveal.js';
import { initLazySections } from '../features/lazySections.js';
import { initScrollFx } from '../features/scrollFx.js';
import { initOdometer } from '../features/odometer.js';
import { initCarousel } from '../features/carousel.js';
import { initAboutCarousel } from '../features/aboutCarousel.js';
import { initChoreography } from '../features/choreography.js';
import { resolvePage, STANDALONE_PAGES } from '../lib/routes.js';
import { getLocation, restoreScrollFor } from '../lib/router.js';
import { useRouteLocation } from '../lib/routeContext.jsx';

/**
 * Page content wrapper. The shared chrome (header, footer, modals…) lives in
 * `SiteChrome` and stays mounted across in-app navigations; this component is
 * remounted per page by the router and owns everything that depends on the
 * page's own DOM: feature modules, scroll position, focus, title and the
 * `data-app-ready` flag.
 */
export function PageLayout({ data, standalone = false, title, children }) {
  const { lang } = useLang();
  const location = useRouteLocation();
  const disposedRef = useRef(false);
  /* Location at the moment this page mounted. Later query-only navigations
     (/gioi-thieu?muc=…, /lien-he?quote=…) update the context in place without
     remounting, so mount-time scroll handling must keep using this snapshot. */
  const mountLocationRef = useRef(location);
  const mountLocation = mountLocationRef.current || getLocation();
  const routeKey = standalone ? resolvePage(mountLocation.pathname) : 'home';
  const activeNav = standalone ? (STANDALONE_PAGES[routeKey] ? STANDALONE_PAGES[routeKey].nav : null) : null;

  /* Before the first paint of the incoming page: put the viewport where this
     history entry should start (top, restored reading position or hash
     target) and hand keyboard / screen-reader focus to the new content. */
  useLayoutEffect(() => {
    restoreScrollFor(mountLocation);
    if (mountLocation.action !== 'init') {
      const main = document.getElementById('main');
      if (main && typeof main.focus === 'function') main.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    disposedRef.current = false;
    const overlays = initOverlays();
    const catalog = initCatalog({ products: data.products, overlays });
    const news = initNews({ news: data.news, overlays });
    const members = initMembers();
    const contact = initContact({ products: data.products, overlays, sendContact });
    const odometer = initOdometer();
    /* Skeleton veils stay a first-load signature: when arriving through the
       client-side router the content is already in memory, so sections that
       are on screen right away are shown immediately (sections further down
       still get the lazy beat when scrolled into view). */
    const lazy = initLazySections({ skipInView: mountLocation.action !== 'init' });
    const reveal = initReveal();
    const scrollFx = initScrollFx();
    const carousel = initCarousel();
    const aboutCarousel = initAboutCarousel();
    const choreography = initChoreography({
      odometer,
      lazy,
      pageNav: standalone ? (activeNav || '') : null
    });

    const markReady = () => {
      if (!disposedRef.current) document.documentElement.dataset.appReady = 'true';
    };
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(markReady, markReady);
    } else {
      markReady();
    }

    return () => {
      disposedRef.current = true;
      delete document.documentElement.dataset.appReady;
      choreography.dispose();
      carousel.dispose();
      aboutCarousel.dispose();
      scrollFx.dispose();
      reveal.dispose();
      odometer.dispose();
      contact.dispose();
      members.dispose();
      news.dispose();
      catalog.dispose();
      overlays.dispose();
      lazy.dispose();
    };
  }, [data, standalone, activeNav]);

  useEffect(() => {
    if (!title) {
      document.title = lang === 'en'
        ? 'Ojitex Vietnam – Sustainable Packaging Solutions from Japan'
        : 'Ojitex Việt Nam – Giải pháp bao bì bền vững từ Nhật Bản';
      return;
    }
    const enTitles = {
      'Giới thiệu – Ojitex Việt Nam': 'About – Ojitex Vietnam',
      'Sản phẩm – Ojitex Việt Nam': 'Products – Ojitex Vietnam',
      'Thành viên – Ojitex Việt Nam': 'Our Network – Ojitex Vietnam',
      'Tin tức – Ojitex Việt Nam': 'News – Ojitex Vietnam',
      'Liên hệ – Ojitex Việt Nam': 'Contact – Ojitex Vietnam'
    };
    document.title = lang === 'en' ? (enTitles[title] || title) : title;
  }, [title, lang]);

  return children;
}
