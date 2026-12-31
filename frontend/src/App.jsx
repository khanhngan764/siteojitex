import { Fragment, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { getBootstrap } from './api/client.js';
import { resolveRoute } from './lib/routes.js';
import { restoreScrollFor, useRouterLocation } from './lib/router.js';
import { RouteLocationProvider } from './lib/routeContext.jsx';
import { LangProvider, useLang } from './i18n/index.jsx';
import { SiteChrome } from './components/layout/SiteChrome.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { ProductsPage } from './pages/ProductsPage.jsx';
import { MembersPage } from './pages/MembersPage.jsx';
import { NewsPage } from './pages/NewsPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

const PAGES = {
  home: HomePage,
  'gioi-thieu': AboutPage,
  'san-pham': ProductsPage,
  'thanh-vien': MembersPage,
  'tin-tuc': NewsPage,
  'lien-he': ContactPage,
  'not-found': NotFoundPage
};

const bootStyle = {
  minHeight: '100vh',
  display: 'grid',
  placeItems: 'center',
  gap: '1rem',
  padding: '2rem',
  textAlign: 'center',
  background: '#f6f1e7',
  color: '#0d2438',
  fontFamily: "'Be Vietnam Pro', system-ui, sans-serif"
};

/* Short, opacity-only page swap (transform/filter on the page wrapper would
   affect fixed / sticky descendants). The header and footer stay mounted. */
const PAGE_EASE = [0.22, 0.61, 0.36, 1];
const PAGE_ENTER_MS = 240;
const PAGE_EXIT_MS = 120;

/**
 * App shell: loads the page data from the Express API (`GET /api/bootstrap`),
 * keeps the site chrome mounted and renders the page matching the current
 * location:
 * `/` (full single-page site) or one of the standalone menu pages
 * (`/gioi-thieu`, `/san-pham`, `/thanh-vien`, `/tin-tuc`, `/lien-he`).
 * Internal links are handled client-side by `lib/router.js` (History API);
 * direct URLs, reloads and crawlers still get the full server-rendered shell.
 */
export function App() {
  return (
    <LangProvider>
      <AppInner />
    </LangProvider>
  );
}

function AppInner() {
  const { lang } = useLang();
  const reduceMotion = useReducedMotion();
  const location = useRouterLocation();
  const route = useMemo(
    () => resolveRoute(location.pathname, location.search),
    [location.pathname, location.search]
  );
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError(null);
    getBootstrap()
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  /* Same-page Back / Forward (hash anchors, About topics, query strings):
     the page itself is not remounted, so restore its reading position here.
     Cross-page history entries are restored by PageLayout when it mounts. */
  useLayoutEffect(() => {
    if (location.action !== 'pop' || !location.sameView) return;
    restoreScrollFor(location);
  }, [location]);

  if (data) {
    const Page = PAGES[route.pageKey] || NotFoundPage;
    const page = (
      <RouteLocationProvider value={location}>
        <Page data={data} />
      </RouteLocationProvider>
    );

    return (
      <SiteChrome route={route}>
        {reduceMotion ? (
          <Fragment key={route.viewKey}>{page}</Fragment>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={route.viewKey}
              className="page-transition"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: PAGE_ENTER_MS / 1000, ease: PAGE_EASE } }}
              exit={{ opacity: 0, transition: { duration: PAGE_EXIT_MS / 1000, ease: PAGE_EASE } }}
            >
              {page}
            </motion.div>
          </AnimatePresence>
        )}
      </SiteChrome>
    );
  }

  if (error) {
    return (
      <div className="boot boot--error" role="alert" style={bootStyle}>
        <img src="/assets/images/ojitex-mark.png" alt="" width="56" height="56" />
        <p><strong>{lang === 'en' ? 'Unable to load Ojitex website data.' : 'Chưa thể tải dữ liệu website Ojitex.'}</strong><br />{lang === 'en' ? 'Please check your connection and try again.' : 'Vui lòng kiểm tra kết nối và thử lại.'}</p>
        <button className="btn btn--ink" type="button" onClick={() => setAttempt((count) => count + 1)}>
          {lang === 'en' ? 'Try again' : 'Thử lại'}
        </button>
      </div>
    );
  }

  return (
    <div className="boot" role="status" aria-live="polite" style={bootStyle}>
      <img src="/assets/images/ojitex-mark.png" alt="" width="56" height="56" />
      <p>{lang === 'en' ? 'Loading Ojitex website…' : 'Đang tải website Ojitex…'}</p>
    </div>
  );
}
