# Ojitex Việt Nam — Website giới thiệu

Website giới thiệu Công ty TNHH Ojitex (Việt Nam), tổ chức theo mô hình
**Frontend ReactJS + Vite** và **Backend API Express**, giữ nguyên thiết kế, nội dung tiếng Việt
và toàn bộ hành vi đã bàn giao (carousel, bộ đếm odometer, modal, hiệu ứng chuyển động, form liên hệ),
kèm hiệu ứng **lazy-loading theo section**, **trang riêng cho từng mục menu**, **carousel ảnh
“photo deck” 5 ảnh ở phần Giới thiệu**, và lớp **hiệu ứng sinh động khi cuộn tới từng khối nội dung
(Scroll FX)**.

> **Lưu ý về form liên hệ:** form **chỉ mô phỏng gửi thành công**. Dữ liệu được kiểm tra ở cả
> frontend và backend, lưu tạm trong bộ nhớ (tối đa 50 yêu cầu, mất khi khởi động lại server) rồi
> trả về mã yêu cầu. **Không có email, CRM hay dịch vụ bên thứ ba nào được gọi.**

---

## 1. Công nghệ

| Phần | Công nghệ |
| --- | --- |
| Frontend | React 19, Vite 8, CSS thuần (tách theo section), font Be Vietnam Pro + Lora Italic nhúng base64 |
| Backend | Node.js (ESM), Express 5 |
| Kiểm thử | Playwright Core (dùng Chrome/Edge cài sẵn trên máy) + Node fetch cho API |
| Quản lý gói | npm workspaces (`frontend`, `backend`) |

Yêu cầu: Node.js >= 20, npm >= 10, cài sẵn Google Chrome (hoặc Edge) để chạy test trình duyệt.

---

## 2. Cấu trúc thư mục

```text
.
├─ frontend/                       # Ứng dụng React + Vite
│  ├─ index.html                   # HTML shell (#root, cờ .js cho progressive enhancement)
│  ├─ vite.config.js               # root=frontend, proxy /api → backend khi dev
│  ├─ public/assets/images/        # 25 ảnh thật (webp/png/svg) + favicon
│  └─ src/
│     ├─ main.jsx                  # Gắn React vào #root, import CSS
│     ├─ App.jsx                   # Tải /api/bootstrap, trạng thái loading / lỗi / sẵn sàng
│     ├─ Site.jsx                  # Chọn trang theo URL (hoặc trang chủ) + khởi tạo/dọn dẹp feature
│     ├─ api/client.js             # getBootstrap(), sendContact(), ApiError
│     ├─ pages/
│     │  ├─ PageLayout.jsx         # Khung trang riêng: header/footer + khởi tạo carousel, aboutCarousel, scrollFx, choreography
│     │  ├─ HomePage.jsx            # "/" — trải nghiệm single-page đầy đủ (menu cuộn mượt)
│     │  └─ AboutPage / ProductsPage / MembersPage / NewsPage / ContactPage / NotFoundPage.jsx
│     ├─ components/
│     │  ├─ layout/                # SvgSprite, Topbar, SiteHeader, MobileMenu, Footer, Floating, PageBreadcrumb
│     │  ├─ sections/              # Hero, About, Tour, Products, Members, News, Contact
│     │  ├─ modals/                # ProductModal, AboutModal, NewsModal
│     │  └─ ui/Toast.jsx
│     ├─ features/                 # Hành vi động (DOM imperative, có dispose)
│     │  ├─ overlays.js            # Modal, mobile drawer, focus trap, Escape, restore focus
│     │  ├─ catalog.js             # Lọc sản phẩm + nạp nội dung modal sản phẩm
│     │  ├─ news.js                # Nạp nội dung modal tin tức
│     │  ├─ members.js             # Tab khu vực + bản đồ thành viên
│     │  ├─ contact.js             # Validate, gửi API mô phỏng, prefill báo giá, reset
│     │  ├─ reveal.js              # IntersectionObserver cho [data-reveal]
│     │  ├─ lazySections.js        # Lazy-loading section: skeleton + shimmer + stagger khi cuộn / bấm menu
│     │  ├─ odometer.js            # Bộ đếm số 25+ / 7 / 270 / 150+
│     │  ├─ carousel.js            # "Khoảnh khắc Ojitex" (#ojitexCarousel): autoplay, vuốt, bàn phím
│     │  ├─ aboutCarousel.js       # Photo deck phần Giới thiệu (#aboutCarousel): 5 ảnh, autoplay 5,2s, kéo/vuốt, phím
│     │  ├─ scrollFx.js            # Scroll FX: parallax decor (--fx-p), vẽ nét SVG (pathLength=1), đánh dấu .is-inview
│     │  └─ choreography.js        # Cuộn mượt, focus-in, back-to-top, scrollspy
│     ├─ lib/                      # dom.js, motion.js, toast.js, routes.js (bảng route + pageHref)
│     └─ styles/
│        ├─ index.css              # Điểm vào, @import theo đúng thứ tự cascade
│        ├─ fonts.css              # @font-face base64
│        └─ tokens/shared/topbar/... (các tệp theo section + pages + motion + lazy + scroll-fx + responsive + reduced-motion)
├─ backend/                        # API Express
│  └─ src/
│     ├─ server.js                 # Điểm khởi động (PORT mặc định 4000)
│     ├─ app.js                    # createApp(): /api JSON + static frontend/dist + SPA fallback
│     ├─ routes/api.js             # Định nghĩa endpoint
│     ├─ data/                     # products.js, news.js, members.js, stats.js (JSON tĩnh)
│     ├─ validators/contact.js     # Quy tắc validate form phía server
│     └─ services/contactStore.js  # Lưu yêu cầu liên hệ mô phỏng trong bộ nhớ
├─ tools/
│  ├─ dev.js                       # Chạy song song backend + Vite
│  ├─ run-tests.js                 # Build → khởi động server :4173 → chạy test → tắt server
│  ├─ api-test.js                  # Test hợp đồng API (fetch)
│  ├─ audit.js / counter-test.js / motion-test.js / carousel-test.js / interaction-test.js
│  ├─ about-carousel-test.js       # Carousel Giới thiệu: autoplay, transition, kéo/vuốt, phím, breakpoint, reduced-motion
│  ├─ scroll-fx-test.js            # Scroll FX: vẽ nét SVG, parallax, entrance từng section, hover sau animation, mobile, reduced-motion
│  ├─ pages-test.js                # Trang riêng theo URL, lazy section, 404, form mô phỏng, mobile drawer
│  ├─ *-qa.js, carousel-slides.js, shoot-preview.js, qa-states.js  # Chụp ảnh QA vào preview/
│  ├─ map-test.js                  # Kiểm tra tọa độ ghim bản đồ
│  ├─ test-url.js / test-helpers.js
│  └─ serve-dist.js                # Chạy backend phục vụ bản build
├─ preview/                        # Ảnh chụp QA (không phải mã nguồn)
└─ package.json                    # Workspaces + script điều phối
```

### Kiến trúc frontend

- `App` gọi `GET /api/bootstrap` **một lần**, sau đó render `<Site data={data} />`.
- `Site.jsx` đọc `location.pathname` qua `lib/routes.js` (không dùng thư viện router) để chọn
  `HomePage` hoặc trang riêng tương ứng; điều hướng giữa các trang là chuyển trang thật
  (`<a href>`), còn trên trang chủ menu vẫn cuộn mượt tới anchor như cũ.
- Cây React sau lần render đầu là **tĩnh**: component chỉ nhận props dữ liệu và render markup, không
  giữ state thay đổi liên tục. Vì vậy các module trong `features/` có thể thao tác trực tiếp DOM
  (class, `hidden`, focus, animation) mà không bị React ghi đè.
- `PageLayout` (dùng cho cả trang chủ lẫn trang riêng) khởi tạo các feature theo thứ tự phụ thuộc
  trong `useEffect` (`initCarousel`, `initAboutCarousel`, `initScrollFx`, `initChoreography`, …) và gọi `dispose()`
  khi unmount. Sau khi mount xong và font sẵn sàng, `document.documentElement.dataset.appReady = 'true'`
  được đặt để test biết trang đã sẵn sàng.
- CSS giữ nguyên hệ thiết kế "giấy kraft / paper-craft": nền `#F6F1E7`, navy `#0D2438`, xanh Oji
  `#244F91`, xanh lá `#2D8C6B`, lime `#DBF06A`.
- Tất cả hiệu ứng tôn trọng `prefers-reduced-motion: reduce`.

### Trang riêng theo URL

| URL | Nội dung | Ghi chú |
| --- | --- | --- |
| `/` | Trang chủ single-page đầy đủ 7 section | Menu đầu trang cuộn mượt tới anchor |
| `/gioi-thieu` | Hero + Giới thiệu (kèm photo deck) + Khoảnh khắc | Vào từ logo/“Giới thiệu” hoặc link chân trang |
| `/san-pham` | Sản phẩm + bộ lọc + modal sản phẩm | “Báo giá sản phẩm” dẫn sang `/lien-he?quote=…` |
| `/thanh-vien` | Mạng lưới thành viên + bản đồ | |
| `/tin-tuc` | Tin tức + modal bài viết | |
| `/lien-he` | Liên hệ + form mô phỏng | Nhận prefill báo giá từ trang Sản phẩm |
| khác | Trang 404 “Không tìm thấy trang” | Vẫn có header/footer và link về các trang |

- Mọi trang riêng dùng chung `PageLayout` (topbar, header, mobile drawer, floating Zalo/điện thoại,
  nút lên đầu trang, footer, toast, 3 modal) và `PageBreadcrumb`; mỗi trang chỉ render section của mình.
- Đường dẫn có dấu `/` cuối hoặc đuôi `.html` (ví dụ `/san-pham/`) được chuẩn hoá về cùng một trang.
- Các ID/class của carousel tour (`#ojitexCarousel`, `.tour-slide`, `.tour-thumb`, `.tour-btn`,
  `#tourFrame`, `#tourPrev/#tourNext/#tourToggle/#tourCurrent/#tourDock`) được giữ nguyên; carousel
  Giới thiệu dùng bộ ID/class riêng hoàn toàn (`#aboutCarousel`, `.about-slide`, `.about-tab`,
  `#aboutStage/#aboutPrev/#aboutNext/#aboutToggle/#aboutCurrent/#aboutTabs/#aboutAnnouncer`).

### Carousel Giới thiệu — photo deck 5 ảnh

Khu ảnh tĩnh cũ trong `#gioi-thieu` (`.about__visual`) đã được thay bằng **photo deck** 5 ảnh thật,
chạy tự động, giữ nguyên badge “Since 2000”, vòng lime và sóng carton trang trí:

| # | Ảnh | Nhãn | Tiêu đề |
| --- | --- | --- | --- |
| 1 | `about-factory.webp` | Sản xuất · Chuẩn Nhật Bản | Tinh thần Nhật Bản |
| 2 | `hero-facade.webp` | Khởi nguồn · Biên Hòa | Nơi hành trình bắt đầu |
| 3 | `about-long-thanh.webp` | Vươn tầm · Long Thành | Nhà máy xanh của tương lai |
| 4 | `carousel-robot.webp` | Tự động hóa | Chính xác trong từng chuyển động |
| 5 | `news-trip.webp` | Con người · 25 năm | Một hành trình, một gia đình |

- **Trình chiếu:** tự chuyển sau 5,2 giây; thanh tiến trình lime chạy theo tab đang hoạt động.
- **Điều khiển:** nút trước/sau, nút tạm dừng–tiếp tục, 5 tab đánh số (bấm để nhảy tới ảnh),
  kéo ngang bằng chuột hoặc vuốt cảm ứng trên khung ảnh (vuốt dọc vẫn cuộn trang bình thường).
- **Hiệu ứng:** thẻ giấy nghiêng nhẹ với 2 lớp giấy trang trí phía sau; ảnh cũ mờ dần và lùi lại
  trong khi ảnh mới trượt vào theo chiều điều hướng, ảnh có Ken Burns zoom chậm, caption (nhãn,
  tiêu đề, mô tả) hiện so le; chuyển động mượt nhờ easing `cubic-bezier(.16,1,.3,1)`.
- **Tạm dừng thông minh:** tự dừng khi rê chuột lên deck, khi focus bàn phím vào carousel, khi
  carousel ra khỏi màn hình, khi chuyển sang tab trình duyệt khác hoặc khi đang kéo; rời đi thì
  tiếp tục đúng tiến trình đang dở. Nút tạm dừng thủ công được ưu tiên (không tự chạy lại khi rời chuột).
- **Bàn phím & trợ năng:** vùng `role="region"` + `aria-roledescription="carousel"`, mỗi slide là
  `group`/`slide` có nhãn “n / 5: tiêu đề”; `Tab` vào carousel, `←`/`→` chuyển ảnh, `Home`/`End` về
  ảnh đầu/cuối, `Space` bật/tắt tự động; thông báo chuyển ảnh thủ công qua vùng `aria-live="polite"`
  ẩn (autoplay không làm ồn trình đọc màn hình).
- **Responsive:** điều chỉnh kích thước deck, nút, tab, caption tại các mốc 1024 / 920 / 760 / 440px;
  ở màn hình hẹp caption vẫn hiển thị đầy đủ trong khung ảnh, không cắt chữ, không tràn ngang.
- **Reduced motion:** khởi đầu ở trạng thái tạm dừng (có nút “Tiếp tục”), không zoom, không trượt,
  không hiệu ứng caption; chuyển ảnh tức thì. Người dùng vẫn có thể bấm phát để xem từng ảnh.
- **Thứ tự Tab:** mọi điều khiển mới nằm trước link `a.link-arrow` trong `#gioi-thieu`, nên
  `Tab` từ link đó vẫn tới `#ojitexCarousel` như bộ test tour carousel yêu cầu.

### Tối ưu cuộn trong modal

- `.modal__dialog` dùng bố cục flex cột với `overflow: hidden`; phần thân modal nằm trong
  `.modal__scroll` (thanh cuộn mảnh, có `tabIndex="0"` và `role="region"` để cuộn bằng bàn phím).
- Modal sản phẩm: đầu modal và thanh hành động `.pm__actions` (Thêm vào báo giá / Nhận báo giá)
  luôn ghim, chỉ phần mô tả `.pm__content` cuộn. Modal giới thiệu: phần đầu và chân modal ghim,
  dòng thời gian cuộn trong `.about-modal__scroll`. Modal tin tức: ảnh hero ghim, nội dung bài
  cuộn trong `.nm__content`.
- Khi mở modal, focus được đưa vào vùng cuộn; `Escape`/nút đóng/X de-zoom về đúng nút đã mở.

### Hiệu ứng lazy-loading theo section

- Các section nội dung (`#gioi-thieu`, `#khoanh-khac`, `#san-pham`, `#thanh-vien`, `#tin-tuc`,
  `#lien-he`) được gắn một lớp phủ skeleton "giấy kraft" (thanh tiêu đề, dòng mô tả, 4 ô nội dung,
  shimmer chạy ngang, vạch tiến trình mảnh ở mép trên, chấm "Đang tải" nhấp nhô) đúng tông nền
  sáng / nền tối của từng section.
- **Khi cuộn tới:** IntersectionObserver phát hiện section vào vùng nhìn thấy → hiện skeleton
  ~430 ms (`is-lazy-loading`, `data-lazy-state="loading"`, `aria-busy="true"`) → gỡ lớp phủ, đánh
  dấu `is-lazy-loaded` và cho các phần tử con (chip giá trị, thẻ sản phẩm, thẻ thành viên, nội dung
  tin tức, phương thức liên hệ) trồi lên nối tiếp nhau bằng Web Animations API.
- **Khi bấm menu / anchor nội trang:** skeleton hiện ngay từ lúc bắt đầu cuộn mượt để đích đến
  trông như đang tải, rồi được gỡ đúng lúc chạm nơi đến, cùng nhịp với hiệu ứng focus-in và stagger.
  Nếu người dùng cuộn tay cắt ngang, skeleton được gỡ và section đó vẫn sẽ chạy nhịp lazy ở lần
  cuộn đầu tiên tới nó.
- **Reduced motion:** không dựng skeleton, không stagger; mọi section hiện ngay (`lazy.css` cũng
  ẩn `.section-lazy` trong `reduced-motion.css`).
- Các lớp phủ được tạo bằng DOM thuần và được gỡ trong `dispose()`; cây React tĩnh không đổi.
  Hiệu ứng chỉ thêm class `is-lazy-loading` / `is-lazy-loaded` và trạng thái `data-lazy-state`,
  không đổi bất kỳ selector nào mà bộ test hiện có đang dùng.

### Hiệu ứng sinh động khi cuộn tới từng khối nội dung (Scroll FX)

Lớp hiệu ứng bổ sung (`features/scrollFx.js` + `styles/scroll-fx.css`) xếp chồng lên reveal
(`[data-reveal]` → `.is-revealed`) và lazy stagger hiện có, **không sửa** các selector hay phần tử
mà `motion-test.js` / `lazySections.js` đang animate. Toàn bộ rule được gate bằng `html.fx-on` —
class chỉ được thêm khi JavaScript chạy và `prefers-reduced-motion` đang tắt.

- **Parallax decor theo tiến độ cuộn:** mỗi section (và footer) nhận giá trị `--fx-p` trong khoảng
  `-1..1` theo vị trí tương đối so với giữa màn hình; các blob/glow nền, gợn sóng carton và vòng
  trang trí của Giới thiệu trôi ngược chiều cuộn (ví dụ `.hero__blob--blue`, `.about__ring`,
  `.tour__blob`, `.products__glow`, `.contact__glow`). `.about__corr` và `.contact__corr` giữ đúng
  góc nghiêng gốc `6deg` / `-8deg` khi trôi.
- **Vẽ nét SVG trang trí:** các SVG gợn sóng / đường corrugation / nét gạch chân tiêu đề hero được
  gắn `pathLength="1"` + `.fx-stroke` (nét song song lệch nhau 90 ms) và được "vẽ" dần bằng
  `stroke-dashoffset` khi khối cha vào màn hình (`.is-inview`, riêng `.stats` dùng `.is-revealed`).
- **Điểm nhấn tiêu đề:** badge số thứ tự / icon kicker bật nảy (`fxPop`), cụm chữ in nghiêng
  `.section-title em` được quét dải màu lime (hoặc lime mờ trên nền tối) từ trái sang phải.
- **Từng section một nhịp riêng:**
  - Hero: đường viền ảnh, con dấu tròn, thẻ nổi và 3 icon chứng nhận lần lượt vào; nhãn 4 chỉ số
    trồi lên so le (số đếm odometer giữ nguyên).
  - Giới thiệu: số thứ tự 3 trụ cột bật nảy; nhãn "Giá trị cốt lõi" trượt vào kèm gạch chân lime
    giãn ra.
  - Sản phẩm: ảnh thẻ thu nhỏ từ `1.16×` (hơi mờ) về kích thước thật, nhãn danh mục / số thứ tự
    hiện lên, mũi tên tròn xoay vào, các nút lọc trồi lên so le — cộng thêm với stagger WAAPI trên
    `.product-item` đã có; sau khi animation kết thúc, hiệu ứng hover (zoom ảnh, nhấc thẻ) hoạt
    động bình thường vì keyframes dùng `fill-mode: backwards`.
  - Thành viên: ảnh bản đồ thu nhỏ/mờ dần vào, chú giải và cụm nút Bắc/Nam bật lên; số thứ tự,
    vạch lime và tag của từng thẻ thành viên vào so le theo nth-child (WAAPI trên `.member-card`
    vẫn chạy song song).
  - Tin tức: ảnh lớn và ảnh thẻ bên cạnh thu nhỏ dần, tag nổi và ngày đăng trượt vào; nội dung
    chữ vẫn do WAAPI đảm nhiệm.
  - Liên hệ: icon 3 phương thức liên hệ bật nảy, mũi tên trượt vào, 3 icon cam kết bật lên; các
    hàng trong form (tiêu đề, 2 hàng input, 2 field, checkbox, nút gửi, ghi chú) trồi lên theo
    nhịp 60 ms. (Form vẫn chỉ mô phỏng gửi thành công như ghi chú đầu README.)
  - Footer: đường hairline 3 màu quét mở từ trái sang phải, thương hiệu + 3 cột link + thanh đáy
    trồi lên so le.
- **Reduced motion & in ấn:** khi `prefers-reduced-motion: reduce`, `scrollFx.js` không thêm
  `fx-on`, không gắn `pathLength`/`.fx-stroke`/`.is-inview`; `reduced-motion.css` đồng thời tắt
  animation/transition/transform của mọi hiệu ứng mới (nền tiêu đề về `none`, nét SVG hiện đủ,
  parallax về 0). `@media print` cũng tắt toàn bộ hiệu ứng mới.
- **Kiểm thử:** `tools/scroll-fx-test.js` (suite `scrollFx`, ~93 kiểm tra) lấy mẫu từng khung hình
  `requestAnimationFrame` khi cuộn tới từng section để xác nhận nét SVG vẽ dần, dải tiêu đề quét
  tới 100%, từng nhóm phần tử thực sự chuyển động rồi ổn định về trạng thái tĩnh, hover vẫn hoạt
  động sau animation, `--fx-p` khớp với transform parallax, footer + trang riêng `/gioi-thieu`,
  không tràn ngang ở desktop 1440 / mobile 390, không lỗi console và chế độ reduced-motion không
  khởi động bất kỳ hiệu ứng nào. Ảnh QA giữa nhịp animation nằm ở `preview/scroll-fx-*.png` và
  `preview/m-scroll-fx-*.png`.

### Kiến trúc backend

- `GET /api/*` trả JSON, luôn có `Cache-Control: no-store`.
- Khi `frontend/dist/index.html` tồn tại, Express phục vụ luôn frontend đã build (assets có hash
  được cache dài hạn, `index.html` không cache, có SPA fallback).
- Dữ liệu sản phẩm / tin tức / thành viên / thống kê là module ES tĩnh trong `backend/src/data/`.
- `POST /api/contact`: validate phía server, lưu vào bộ nhớ (tối đa 50 mục, không gửi đi đâu).

---

## 3. Cài đặt và chạy

```bash
npm install          # cài dependencies cho cả hai workspace
```

### Phát triển (dev)

```bash
npm run dev
```

- Backend API: `http://127.0.0.1:4000`
- Frontend Vite (HMR): `http://localhost:5173` — `/api` được proxy sang backend.

Có thể chạy riêng: `npm run dev:backend` và `npm run dev:frontend` (hai terminal).

### Build và chạy production

```bash
npm run build        # vite build → frontend/dist
npm start            # Express phục vụ API + frontend/dist tại http://127.0.0.1:4000
# hoặc: npm run serve
```

Biến môi trường:

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `PORT` | `4000` | Cổng backend |
| `HOST` | `127.0.0.1` | Địa chỉ bind của backend |
| `OJITEX_API_URL` | `http://127.0.0.1:4000` | Đích proxy `/api` của Vite khi dev |

### Triển khai lên Vercel

Repo có sẵn `vercel.json` và `api/index.js` để chạy frontend tĩnh + API Express trên Vercel:

- **Root Directory**: để trống hoặc `./` (gốc repo, **không** chọn `frontend`) để Vercel đọc
  `vercel.json` và nhận function `api/index.js`.
- Build: `npm ci` → `npm run build` → output `frontend/dist` (Vite ghi đúng thư mục này).
- Rewrite `/api/*` → function `api/index.js` (dùng chung `backend/src/app.js`); các đường dẫn
  SPA còn lại fallback về `/index.html` để reload `/san-pham`, `/tin-tuc`… không bị 404.
- `POST /api/contact` vẫn là mô phỏng; trên serverless dữ liệu chỉ nằm trong bộ nhớ của từng
  function instance, không đảm bảo lưu giữ giữa các request hay giữa các lần cold start.

---

## 4. API

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| GET | `/api/health` | `{ ok: true, service: 'ojitex-api', time }` |
| GET | `/api/bootstrap` | Tất cả dữ liệu trang cần: `products`, `productFilters`, `news`, `members` (kèm `mapDots`, `mapClusters`, `mapLegend`), `stats` |
| GET | `/api/products` | `{ items, filters }` — 8 sản phẩm, 5 nhóm lọc |
| GET | `/api/products/:key` | Một sản phẩm (`rsc`, `flexo`, `wrap`, `display`, `offset`, `specialty`, `heavy`, `sheets`); 404 `not_found` |
| GET | `/api/news` | `{ items }` — 3 bài viết (`anniversary`, `safety`, `trip`) |
| GET | `/api/news/:key` | Một bài viết; 404 `not_found` |
| GET | `/api/members` | `{ items, mapDots, mapClusters, mapLegend }` |
| GET | `/api/stats` | `{ items }` — 4 chỉ số: 25+, 7, 270, 150+ |
| POST | `/api/contact` | Gửi yêu cầu tư vấn (**mô phỏng**), xem bên dưới |

### `POST /api/contact` (mô phỏng)

Body JSON: `{ name, company, email, phone, need, message, consent }`.

- `name` ≥ 2 ký tự; `email` đúng định dạng; `phone` không bắt buộc, nếu có thì 9–12 chữ số;
  `need` thuộc danh sách nhu cầu; `message` ≥ 10 ký tự; `consent` phải là `true`.
- **201**: `{ ok: true, simulated: true, id: "OJ-…", receivedAt: "…" }`
- **422**: `{ ok: false, error: "validation_failed", errors: { field: "thông báo tiếng Việt" } }`
- **400**: `invalid_json` (JSON hỏng) · **413**: `payload_too_large` (body > 32kb)
- Không gửi email/CRM; dữ liệu chỉ nằm trong bộ nhớ tiến trình backend và mất khi restart.

---

## 5. Kiểm thử

```bash
npm test                     # build + chạy toàn bộ suite (api, counter, motion, carousel, aboutCarousel, scrollFx, pages, interaction, audit)
npm run test:api             # chỉ test hợp đồng API
npm run test:counter         # odometer 25+ / 7 / 270 / 150+ (desktop, replay, mobile, reduced-motion)
npm run test:motion          # cuộn mượt + focus-in, modal, back-to-top, reduced-motion
npm run test:carousel        # carousel tour "Khoảnh khắc": autoplay, vuốt/kéo, bàn phím, responsive, reduced-motion
npm run test:about-carousel  # carousel Giới thiệu: 5 ảnh, a11y, fade-out/mượt, autoplay, hover, kéo/vuốt, phím, breakpoint, reduced-motion
npm run test:scroll-fx       # Scroll FX: vẽ nét SVG, parallax, entrance từng section, hover sau animation, mobile, reduced-motion
npm run test:pages           # trang riêng /gioi-thieu … /lien-he, 404, lazy section, form mô phỏng, mobile drawer
npm run test:interaction     # luồng tương tác đầy đủ desktop + mobile
npm run test:audit           # audit id, anchor, ảnh, aria, SEO
npm run test:pages -- --no-build   # bỏ qua bước build (dùng frontend/dist hiện có)
```

- Tổng cộng 9 suite; `aboutCarousel` (~100 kiểm tra), `scrollFx` (~93 kiểm tra) và `pages`
  (~112 kiểm tra) là các suite mới, chạy trên cả desktop, mobile cảm ứng (CDP touch), quét
  breakpoint 320–1440px và reduced-motion.

- `tools/run-tests.js` build frontend, khởi động Express (API + `frontend/dist`) ở cổng `4173`,
  chờ `/api/health`, rồi chạy từng suite và **luôn tắt server** khi xong.
- Trình duyệt: mặc định dùng Chrome tại `C:/Program Files/Google/Chrome/Application/chrome.exe`;
  đặt `CHROME_PATH` nếu cài chỗ khác (Edge cũng được).
- Chạy test với server khác: `OJITEX_TEST_URL=https://… npm test`.
- Các script QA chụp ảnh (`node tools/qa-states.js`, `shoot-preview.js`, `motion-qa.js`,
  `carousel-qa.js`, `carousel-slides.js`, `counter-qa.js`) cần server test đang chạy:
  ```bash
  npm run build && npm start          # terminal 1 (cổng 4000)
  # terminal 2:
  $env:OJITEX_TEST_URL='http://127.0.0.1:4000/'; node tools/qa-states.js
  ```
 Ảnh QA được ghi vào `preview/`.

---

## 6. Ghi chú kế thừa hành vi

- Toàn bộ ID, class, `data-*`, `aria-*` của bản bàn giao được giữ nguyên để CSS và bộ test hiện có
  tiếp tục hoạt động; carousel Giới thiệu mới chỉ thay nội dung bên trong `.about__visual` (giữ
  `.about__ring`, `.about__badge`, `.about__corr`) và dùng hệ selector riêng.
- **Form liên hệ chỉ mô phỏng gửi thành công** (lưu in-memory, tối đa 50 yêu cầu, không gọi email/CRM
  hay dịch vụ ngoài); đây là hành vi có chủ đích, không phải thiếu sót kỹ thuật.
- Người dùng đang bật giảm chuyển động (`prefers-reduced-motion: reduce`) sẽ thấy carousel Giới
  thiệu đứng yên sẵn, chuyển ảnh tức thì và toàn bộ Scroll FX (parallax, vẽ nét, entrance) tắt
  hẳn — nội dung hiện ngay. Muốn xem đầy đủ hiệu ứng, bật lại “Animation effects”
  trong Windows (Cài đặt → Trợ năng → Hiệu ứng hình ảnh) hoặc trong DevTools → Rendering →
  Emulate CSS media feature `prefers-reduced-motion: no-preference`.
- Định dạng ảnh: `assets/images/*` được phục vụ từ `frontend/public` (dev) và được Vite copy sang
  `frontend/dist/assets/images` (build).
- Font và CSS được bundle vào JS/CSS bởi Vite; không còn phụ thuộc file tĩnh ở thư mục gốc.
