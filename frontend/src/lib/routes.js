/**
 * Client-side route table for the site.
 *
 * - `/` is the original single-page experience (all sections, smooth-scroll menu).
 * - Every main menu item also has its own standalone page:
 *   `/gioi-thieu`, `/san-pham`, `/thanh-vien`, `/tin-tuc`, `/lien-he`.
 *   These are served by the existing SPA fallback (Vite dev server + Express)
 *   and display only that menu's content with the shared header/footer.
 */

export const HOME_TITLE = 'Ojitex Việt Nam – Giải pháp bao bì bền vững từ Nhật Bản';
export const NOT_FOUND_TITLE = 'Không tìm thấy trang – Ojitex Việt Nam';

export const STANDALONE_PAGES = {
  'gioi-thieu': {
    path: '/gioi-thieu',
    nav: 'gioi-thieu',
    label: 'Giới thiệu',
    heading: 'Giới thiệu Ojitex',
    title: 'Giới thiệu – Ojitex Việt Nam'
  },
  'san-pham': {
    path: '/san-pham',
    nav: 'san-pham',
    label: 'Sản phẩm',
    heading: 'Sản phẩm bao bì Ojitex',
    title: 'Sản phẩm – Ojitex Việt Nam'
  },
  'thanh-vien': {
    path: '/thanh-vien',
    nav: 'thanh-vien',
    label: 'Thành viên',
    heading: 'Mạng lưới thành viên Ojitex',
    title: 'Thành viên – Ojitex Việt Nam'
  },
  'tin-tuc': {
    path: '/tin-tuc',
    nav: 'tin-tuc',
    label: 'Tin tức',
    heading: 'Tin tức Ojitex',
    title: 'Tin tức – Ojitex Việt Nam'
  },
  'lien-he': {
    path: '/lien-he',
    nav: 'lien-he',
    label: 'Liên hệ',
    heading: 'Liên hệ Ojitex',
    title: 'Liên hệ – Ojitex Việt Nam'
  }
};

/** Header / mobile menu items. "Trang chủ" is item 01, "Giới thiệu" item 02. */
export const NAV_ITEMS = [
  { nav: 'trang-chu', label: 'Trang chủ' },
  { nav: 'gioi-thieu', label: 'Giới thiệu' },
  { nav: 'san-pham', label: 'Sản phẩm' },
  { nav: 'thanh-vien', label: 'Thành viên' },
  { nav: 'tin-tuc', label: 'Tin tức' },
  { nav: 'lien-he', label: 'Liên hệ' }
];

/** Submenu for "Giới thiệu" (shown in header/mobile menu + routed on /gioi-thieu). */
export const ABOUT_SUBMENU = [
  { slug: 'gioi-thieu-chung', label: 'Giới thiệu chung' },
  { slug: 'lich-su-hinh-thanh', label: 'Lịch sử hình thành' },
  { slug: 'su-menh-tam-nhin', label: 'Sứ mệnh, tầm nhìn' },
  { slug: 'gia-tri-cot-loi', label: 'Giá trị cốt lõi' },
  { slug: 'chung-nhan', label: 'Chứng nhận đạt được' }
];

export function aboutSubHref(slug) {
  if (!slug || slug === 'gioi-thieu-chung') return '/gioi-thieu';
  return `/gioi-thieu?muc=${encodeURIComponent(slug)}`;
}

export function resolveAboutSub(search) {
  try {
    const params = new URLSearchParams(search || '');
    const muc = params.get('muc') || '';
    const found = ABOUT_SUBMENU.find((item) => item.slug === muc);
    return found ? found.slug : 'gioi-thieu-chung';
  } catch {
    return 'gioi-thieu-chung';
  }
}

/** Footer "Khám phá" links always open the standalone pages (home → `/`). */
export const FOOTER_PAGE_LINKS = NAV_ITEMS.map((item) => ({
  nav: item.nav,
  label: item.label,
  href: item.nav === 'trang-chu' ? '/' : '/' + item.nav
}));

/* Internal section anchors → standalone page that shows that content. */
const HASH_TO_PATH = {
  '#trang-chu': '/',
  '#gioi-thieu': '/gioi-thieu',
  '#khoanh-khac': '/gioi-thieu',
  '#san-pham': '/san-pham',
  '#thanh-vien': '/thanh-vien',
  '#tin-tuc': '/tin-tuc',
  '#lien-he': '/lien-he'
};

/**
 * Normalises `/san-pham/`, `/san-pham.html`, `/index.html` so trailing slashes
 * and the `.html` suffix keep resolving to the same page.
 */
export function normalizePath(pathname) {
  let path = String(pathname || '/');
  if (/\/index\.html$/i.test(path)) return '/';
  path = path.replace(/\/+$/, '') || '/';
  path = path.replace(/\.html$/i, '').toLowerCase();
  return path || '/';
}

/** Returns 'home', one of the standalone page keys, or 'not-found'. */
export function resolvePage(pathname) {
  const path = normalizePath(pathname);
  if (path === '/') return 'home';
  const key = path.slice(1);
  return Object.prototype.hasOwnProperty.call(STANDALONE_PAGES, key) ? key : 'not-found';
}

/**
 * Full route description for the app shell. `viewKey` identifies the page
 * content that should be mounted (query strings are handled inside the page:
 * `/gioi-thieu?muc=…` swaps the topic without remounting the layout).
 */
export function resolveRoute(pathname, search = '') {
  const pageKey = resolvePage(pathname);
  if (pageKey === 'home') {
    return { pageKey, viewKey: '/', standalone: false, activeNav: null, title: null };
  }
  if (pageKey === 'not-found') {
    return {
      pageKey,
      viewKey: normalizePath(pathname),
      standalone: true,
      activeNav: null,
      title: NOT_FOUND_TITLE
    };
  }
  const page = STANDALONE_PAGES[pageKey];
  return {
    pageKey,
    viewKey: normalizePath(pathname),
    standalone: true,
    activeNav: page.nav,
    title: page.title
  };
}

/**
 * Maps an in-page anchor (`#san-pham`, `#lien-he`, …) to its standalone page
 * when rendering outside the home page. On the home page anchors are returned
 * untouched so the delivered single-page behaviour is unchanged.
 */
export function pageHref(hash, standalone = false) {
  if (!standalone) return hash;
  return HASH_TO_PATH[hash] || hash;
}

/**
 * Header / mobile nav link.
 * - "Sản phẩm" always opens the standalone full catalogue (`/san-pham`): the
 *   home page only shows a compact preview, so the menu gives the complete,
 *   filterable experience on every page.
 * - Other items stay in-page anchors on home and open standalone pages elsewhere.
 */
export function navHref(nav, standalone = false) {
  if (nav === 'san-pham') return '/san-pham';
  if (!standalone) return '#' + nav;
  if (nav === 'trang-chu') return '/';
  return '/' + nav;
}
