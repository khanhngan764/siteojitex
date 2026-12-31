import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import { useLang } from '../../i18n/index.jsx';
import { trapFocus } from '../../lib/dom.js';
import { canUseFinePointer } from '../../lib/motionTokens.js';

/**
 * "Đề án cải tiến" (#giai-phap) — an exhibition gallery for the six packaging
 * improvement boards. Each board is presented as a framed poster on a dark
 * gallery wall, paired with an editorial info card (problem, idea, numbers).
 *
 * Behaviour:
 * - The collection can be browsed with the tab rail (roving tabindex + arrow
 *   keys), the previous/next buttons, or the lightbox (left/right keys).
 * - Optional auto-advance every AUTOPLAY_MS pauses on hover, on keyboard focus
 *   inside the section, while off-screen, while the lightbox is open and under
 *   prefers-reduced-motion (where the play control is not rendered at all).
 *   Pressing the play control lifts the hover/focus hold so autoplay resumes
 *   immediately; the autoplay timer resets after any manual change.
 * - The poster tilts with the pointer on fine-pointer devices; all pointer
 *   driven motion is skipped under reduced motion.
 * - The full-size poster opens in a body-level portal dialog with backdrop /
 *   Escape close, Tab trap, body scroll lock and focus restoration.
 */
const AUTOPLAY_MS = 7000;

const pad2 = (n) => String(n).padStart(2, '0');

const PROJECTS = [
  {
    key: 'easy-display',
    sheet: '05',
    accent: '#244f91',
    glow: 'rgba(44, 99, 179, .5)',
    img: '/assets/images/solutions/easy-display.webp',
    thumb: '/assets/images/solutions/easy-display-240.webp',
    name: { vi: 'Dễ trưng bày', en: 'Easy display' },
    tag: { vi: 'SRP · Bán lẻ', en: 'SRP · Retail' },
    title: { vi: ['Dễ', 'trưng bày'], en: ['Easy', 'display'] },
    sub: {
      vi: 'Hộp SRP cho “Ikinari Simechau Nabe” — mở hộp chỉ bằng một lần kéo nhẹ, rồi dùng luôn làm khay trưng bày.',
      en: 'SRP carton for “Ikinari Simechau Nabe” — open it with one light pull, then turn it straight into a display tray.'
    },
    points: {
      vi: [
        'Bỏ băng keo dán miệng: chỉ cần dùng lực nhỏ để mở hộp.',
        'Đường cắt răng cưa lượn sóng giúp mở dễ, hạn chế rách và sập hộp.',
        'Cửa sổ mặt trước biến hộp thành khay trưng bày và có thể xếp chồng.'
      ],
      en: [
        'No tear tape: the lid opens with a gentle pull.',
        'Wavy perforation opens cleanly and keeps the box from tearing or collapsing.',
        'A front window turns the carton into a stackable display tray.'
      ]
    },
    metrics: {
      vi: [['SRP', 'Hộp sẵn sàng lên kệ'], ['0', 'Băng keo dán miệng'], ['2 trong 1', 'Vận chuyển + trưng bày']],
      en: [['SRP', 'Shelf-ready carton'], ['0', 'Tear tape needed'], ['2-in-1', 'Shipping + display']]
    },
    alt: {
      vi: 'Poster đề án 05 – Dễ trưng bày: hộp SRP cho Ikinari Simechau Nabe với cửa sổ trưng bày và đường cắt răng cưa',
      en: 'Project board 05 – Easy display: an SRP carton for Ikinari Simechau Nabe with a display window and wavy perforation'
    }
  },
  {
    key: 'saving-cost',
    sheet: '03',
    accent: '#b0522f',
    glow: 'rgba(194, 103, 69, .48)',
    img: '/assets/images/solutions/saving-cost.webp',
    thumb: '/assets/images/solutions/saving-cost-240.webp',
    name: { vi: 'Tiết kiệm chi phí', en: 'Saving cost' },
    tag: { vi: 'Tối ưu chi phí', en: 'Cost optimisation' },
    title: { vi: ['Tiết kiệm', 'chi phí'], en: ['Saving', 'cost'] },
    sub: {
      vi: 'Hộp carton tích hợp chức năng display cho bánh Tortillas bán tại Costco — ít carton hơn, gấp nhanh hơn.',
      en: 'Display-ready carton for Tortillas sold at Costco — less board, faster folding.'
    },
    points: {
      vi: [
        'Giảm khoảng 6% lượng carton sử dụng.',
        'Chuyển sang kiểu hộp A (RSC) để gấp nhanh hơn.',
        'Vẫn xếp chồng 3 tầng trong tủ mát và mở mặt trước khi lên kệ.'
      ],
      en: [
        'About 6% less carton board per box.',
        'Switches to an RSC-style box for faster folding.',
        'Still stacks three high in the chiller and opens at the front for shelf display.'
      ]
    },
    metrics: {
      vi: [['-6%', 'Carton sử dụng'], ['RSC', 'Kiểu hộp gấp nhanh hơn'], ['3 tầng', 'Xếp chồng trong tủ mát']],
      en: [['-6%', 'Carton board used'], ['RSC', 'Faster-folding box style'], ['3 high', 'Stacking in the chiller']]
    },
    alt: {
      vi: 'Poster đề án 03 – Tiết kiệm chi phí: so sánh hộp Tortillas trước và sau cải tiến cho Costco',
      en: 'Project board 03 – Saving cost: before-and-after Tortillas carton for Costco'
    }
  },
  {
    key: 'innovative-design',
    sheet: '06',
    accent: '#2c63b3',
    glow: 'rgba(79, 134, 217, .5)',
    img: '/assets/images/solutions/innovative-design.webp',
    thumb: '/assets/images/solutions/innovative-design-240.webp',
    name: { vi: 'Thiết kế sáng tạo', en: 'Innovative design' },
    tag: { vi: 'Tay nắm kiểu mới', en: 'New handle concept' },
    title: { vi: ['Thiết kế', 'sáng tạo'], en: ['Innovative', 'design'] },
    sub: {
      vi: 'Tay nắm kiểu cầm ngang — chuyển lỗ cầm lên mặt trên và mặt dưới để cầm hộp chắc hơn.',
      en: 'A horizontal-carry handle — moving the grip to the top and bottom faces for a sturdier hold.'
    },
    points: {
      vi: [
        'Xoay hộp 90° khi cầm, luồn tay vào lỗ ở mặt trên và mặt dưới.',
        'Tay nắm hai lớp — cánh ngoài và cánh trong — chịu lực tốt hơn.',
        'Hạn chế rách lỗ tay nắm như kiểu cầm dọc thông thường.'
      ],
      en: [
        'Turn the box 90° when carrying and grip through the top and bottom holes.',
        'A two-layer handle — outer and inner flaps — carries the load better.',
        'Reduces the handle tearing common with conventional vertical grips.'
      ]
    },
    metrics: {
      vi: [['90°', 'Góc xoay khi cầm'], ['2 lớp', 'Cánh ngoài + cánh trong'], ['Bền hơn', 'Hạn chế rách tay nắm']],
      en: [['90°', 'Turn when carrying'], ['2 layers', 'Outer + inner flap'], ['Tougher', 'Less handle tearing']]
    },
    alt: {
      vi: 'Poster đề án 06 – Thiết kế sáng tạo: tay nắm kiểu cầm ngang với lỗ trên mặt trên và mặt dưới hộp',
      en: 'Project board 06 – Innovative design: a horizontal-carry handle with openings on the top and bottom faces'
    }
  },
  {
    key: 'efficient-display',
    sheet: '07',
    accent: '#8a6414',
    glow: 'rgba(201, 154, 43, .46)',
    img: '/assets/images/solutions/efficient-display.webp',
    thumb: '/assets/images/solutions/efficient-display-240.webp',
    name: { vi: 'Trưng bày hiệu quả', en: 'Efficient display' },
    tag: { vi: 'Trưng bày tại kệ', en: 'On-shelf display' },
    title: { vi: ['Trưng bày', 'hiệu quả'], en: ['Efficient', 'display'] },
    sub: {
      vi: 'Thêm tính năng display cho hộp carton bằng cách chia đôi — một hộp, hai khay, đặt thẳng lên kệ.',
      en: 'Adding display to a carton by splitting it down the middle — one box, two trays, straight onto the shelf.'
    },
    points: {
      vi: [
        'Tách hộp tại chính giữa thành 2 khay, đặt trực tiếp lên kệ.',
        'Trưng bày nhiều sản phẩm hơn trên cùng một diện tích kệ.',
        'Không phát sinh rác thải khi mở hộp; sản phẩm bên trong dễ nhìn thấy.'
      ],
      en: [
        'Split the box down the middle into two trays and set them straight on the shelf.',
        'Shows more product in the same shelf space.',
        'No waste when opening the box, and shoppers see the product clearly.'
      ]
    },
    metrics: {
      vi: [['1 → 2', 'Hộp thành hai khay'], ['0', 'Rác thải khi mở hộp'], ['Kệ', 'Đặt trực tiếp, dễ nhìn']],
      en: [['1 → 2', 'Box into two trays'], ['0', 'Waste when opening'], ['Shelf', 'Straight to display']]
    },
    alt: {
      vi: 'Poster đề án 07 – Trưng bày hiệu quả: hộp carton chia đôi thành hai khay trưng bày đặt trên kệ',
      en: 'Project board 07 – Efficient display: a carton split in half into two shelf-ready display trays'
    }
  },
  {
    key: 'efficient-packing',
    sheet: '25',
    accent: '#143a5f',
    glow: 'rgba(36, 79, 145, .52)',
    img: '/assets/images/solutions/efficient-packing.webp',
    thumb: '/assets/images/solutions/efficient-packing-240.webp',
    name: { vi: 'Đóng gói hiệu quả', en: 'Efficient packing' },
    tag: { vi: 'Đóng gói · Vận tải', en: 'Packing · Logistics' },
    title: { vi: ['Đóng gói', 'hiệu quả'], en: ['Efficient', 'packing'] },
    sub: {
      vi: 'Cải tiến đóng gói cần gạt nước ô tô cho thị trường nước ngoài: xếp so le thay vì xếp lưới.',
      en: 'Better packing for automotive wiper blades for export markets: staggered rows instead of a grid.'
    },
    points: {
      vi: [
        'Xếp so le vẫn đủ 96 sản phẩm/giá, giảm chiều cao kiện từ 850 mm xuống 640 mm.',
        'Từ 3 lên 4 giá mỗi container: tăng 23% tải, giảm 19% carton và 66% vật liệu đóng gói.',
        'Tiết kiệm 3,5 triệu Yên mỗi năm.'
      ],
      en: [
        'Staggered rows still fit 96 pcs/rack and cut the load height from 850 mm to 640 mm.',
        'From 3 to 4 racks per container: 23% more load, 19% less carton and 66% less packing material.',
        'Saves ¥3.5 million per year.'
      ]
    },
    metrics: {
      vi: [['-66%', 'Vật liệu đóng gói'], ['+23%', 'Tải container'], ['3,5 Tr ¥', 'Tiết kiệm mỗi năm']],
      en: [['-66%', 'Packing material'], ['+23%', 'Container load'], ['¥3.5M', 'Saved per year']]
    },
    alt: {
      vi: 'Poster đề án 25 – Đóng gói hiệu quả: xếp so le cần gạt nước ô tô, giảm chiều cao kiện và tăng tải container',
      en: 'Project board 25 – Efficient packing: staggered wiper-blade packing that lowers the load and fits more per container'
    }
  },
  {
    key: 'multi-mode-display',
    sheet: 'P01',
    accent: '#237a5d',
    glow: 'rgba(45, 140, 107, .55)',
    img: '/assets/images/solutions/multi-mode-display.webp',
    thumb: '/assets/images/solutions/multi-mode-display-240.webp',
    name: { vi: 'Đa chế độ trưng bày', en: 'Multi-mode display' },
    tag: { vi: 'Giải thưởng · JPCA 2023', en: 'Award · JPCA 2023' },
    title: { vi: ['Đa chế độ', 'trưng bày'], en: ['Multi-mode', 'display'] },
    sub: {
      vi: 'Hộp SRP cho sản phẩm chai: một kiểu hộp, ba chế độ trưng bày, thay băng keo bằng đường cắt răng cưa.',
      en: 'SRP carton for bottled products: one box, three display modes, and perforation instead of tear tape.'
    },
    points: {
      vi: [
        'Ba chế độ: A mở mặt trên · B giữ 2 cạnh để xếp chồng · C dạng khay trưng bày.',
        'Đường cắt răng cưa thay băng keo; hộp mở từ mặt trên rồi dùng luôn làm khay.',
        'Thời gian xử lý giảm từ 55s xuống 20s với nhân viên chuyên nghiệp, từ 180s xuống 25s với người mới.'
      ],
      en: [
        'Three modes: A open top · B keep two sides to stack · C display tray.',
        'Perforation replaces tear tape; the box opens from the top and becomes the tray.',
        'Handling time drops from 55s to 20s for experienced staff and from 180s to 25s for newcomers.'
      ]
    },
    metrics: {
      vi: [['3', 'Chế độ trưng bày'], ['20s', 'Xử lý (từ 55s)'], ['JPCA 2023', 'Giải thưởng bao bì Nhật Bản']],
      en: [['3', 'Display modes'], ['20s', 'Handling (from 55s)'], ['JPCA 2023', 'Japan packaging award']]
    },
    award: {
      vi: 'Giải thưởng Japan Packaging Contest 2023 · Rock Field Co., Ltd.',
      en: 'Japan Packaging Contest 2023 Award · Rock Field Co., Ltd.'
    },
    alt: {
      vi: 'Poster P01 – Đa chế độ trưng bày: hộp SRP cho sản phẩm chai với ba chế độ trưng bày, đạt giải Japan Packaging Contest 2023',
      en: 'Board P01 – Multi-mode display: an SRP carton for bottled products with three display modes, winner of the Japan Packaging Contest 2023 award'
    }
  }
];

const UI = {
  vi: {
    kicker: 'Đề án cải tiến',
    title: ['Sáng tạo trong ', 'từng nếp gấp.'],
    intro: 'Sáu đề án cải tiến bao bì từ bộ poster triển lãm của Ojitex — từ hộp SRP trưng bày, kết cấu tiết kiệm chi phí đến cách đóng gói thông minh hơn cho hàng xuất khẩu. Mỗi poster là một lời giải thực tế: vấn đề, ý tưởng và con số đi kèm.',
    metaProjects: '06 đề án cải tiến',
    metaHint: 'Nhấn poster để xem lớn',
    exhibition: 'OJITEX PACKAGING EXHIBITION',
    sheet: 'Đề án',
    zoom: 'Xem lớn',
    zoomAria: (name) => `Xem poster cỡ lớn: ${name}`,
    prev: 'Đề án trước',
    next: 'Đề án tiếp theo',
    open: 'Xem poster cỡ lớn',
    cta: 'Yêu cầu thiết kế tương tự',
    rail: 'Bộ sưu tập · 06 đề án',
    tabsAria: 'Chọn đề án cải tiến',
    pause: 'Tạm dừng',
    auto: 'Tự động',
    pauseTitle: 'Tạm dừng tự động chuyển đề án',
    autoTitle: 'Bật tự động chuyển đề án',
    posterOf: (sheet) => `Poster ${sheet}`,
    lbClose: 'Đóng poster',
    lbPrev: 'Poster trước',
    lbNext: 'Poster tiếp theo',
    lbIndex: (i, total, sheet) => `${pad2(i + 1)} / ${pad2(total)} · Poster ${sheet}`
  },
  en: {
    kicker: 'Improvement projects',
    title: ['Creativity in ', 'every fold.'],
    intro: 'Six packaging improvement projects from Ojitex’s exhibition boards — from shelf-ready SRP cartons and cost-saving structures to smarter packing for export. Each board is a real proposal: a problem, an idea and the numbers behind it.',
    metaProjects: '06 improvement projects',
    metaHint: 'Click a poster to enlarge',
    exhibition: 'OJITEX PACKAGING EXHIBITION',
    sheet: 'Board',
    zoom: 'Enlarge',
    zoomAria: (name) => `Enlarge poster: ${name}`,
    prev: 'Previous project',
    next: 'Next project',
    open: 'View full-size poster',
    cta: 'Request a similar design',
    rail: 'Collection · 06 projects',
    tabsAria: 'Choose an improvement project',
    pause: 'Pause',
    auto: 'Auto',
    pauseTitle: 'Pause the automatic project slideshow',
    autoTitle: 'Start the automatic project slideshow',
    posterOf: (sheet) => `Poster ${sheet}`,
    lbClose: 'Close poster',
    lbPrev: 'Previous poster',
    lbNext: 'Next poster',
    lbIndex: (i, total, sheet) => `${pad2(i + 1)} / ${pad2(total)} · Poster ${sheet}`
  }
};

export function Solutions() {
  const { lang } = useLang();
  const reduceMotion = !!useReducedMotion();
  const ui = UI[lang === 'en' ? 'en' : 'vi'];
  const total = PROJECTS.length;

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hoverHold, setHoverHold] = useState(false);
  const [focusHold, setFocusHold] = useState(false);
  const [playBoost, setPlayBoost] = useState(false);
  const [inView, setInView] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const tabsRef = useRef(null);
  const tabRefs = useRef([]);
  const modalRef = useRef(null);
  const triggerRef = useRef(null);
  const lightboxRef = useRef(null);
  const indexRef = useRef(index);
  const pendingIndexRef = useRef(null);
  lightboxRef.current = lightbox;
  indexRef.current = index;

  const active = PROJECTS[index];
  const lb = lightbox !== null ? PROJECTS[lightbox] : null;
  const activeTabId = `sol-tab-${active.key}`;
  /* Hovering or keyboard-focusing the gallery holds the slideshow; pressing
     the play control explicitly lifts that hold so it can actually resume
     under the pointer / focused button. The boost resets once the pointer or
     focus leaves the section. */
  const hold = (hoverHold || focusHold) && !playBoost;
  const progressRunning = playing && !hold && inView && lightbox === null && !reduceMotion;

  const selectProject = (next) => {
    setIndex(((next % total) + total) % total);
  };

  const togglePlaying = () => {
    const next = !playing;
    setPlaying(next);
    setPlayBoost(next);
  };

  /* Close the lightbox, carry the last viewed poster back to the main stage
     and remember it so focus can be restored to the matching tab if the
     original trigger was remounted by the index change. */
  const closeLightbox = () => {
    const current = lightboxRef.current;
    if (current !== null) {
      pendingIndexRef.current = current;
      setIndex(current);
    }
    setLightbox(null);
  };

  /* ---- Auto-advance: only while visible, untouched and motion is allowed ---- */
  useEffect(() => {
    if (!playing || hold || !inView || lightbox !== null || reduceMotion) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, hold, inView, lightbox !== null, reduceMotion, index, total]);

  /* ---- Section visibility (pauses the timer off-screen) ---- */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver !== 'function') {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => setInView(entry.isIntersecting));
    }, { threshold: 0.15 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  /* ---- Preload the next full poster so transitions feel instant ---- */
  useEffect(() => {
    if (!inView) return;
    const next = PROJECTS[(index + 1) % total];
    const img = new Image();
    img.src = next.img;
  }, [index, inView, total]);

  useEffect(() => {
    if (lightbox === null) return;
    const next = PROJECTS[(lightbox + 1) % total];
    const img = new Image();
    img.src = next.img;
  }, [lightbox, total]);

  /* ---- Keep the active tab visible inside the mobile horizontal strip ---- */
  useEffect(() => {
    const strip = tabsRef.current;
    const tab = tabRefs.current[index];
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth + 2) return;
    const left = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
    if (typeof strip.scrollTo === 'function') {
      strip.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
    } else {
      strip.scrollLeft = left;
    }
  }, [index, reduceMotion]);

  /* ---- Lightbox dialog: lock body scroll, trap focus, Escape / arrows ---- */
  useEffect(() => {
    if (lightbox === null) return undefined;
    const modal = modalRef.current;
    const dialog = modal ? modal.querySelector('.sol-lightbox__dialog') : null;
    const trigger = triggerRef.current;
    document.body.classList.add('no-scroll');

    const onKeyDown = (event) => {
      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setLightbox((current) => (current === null ? current : (current + 1) % total));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setLightbox((current) => (current === null ? current : (current - 1 + total) % total));
      } else if (event.key === 'Tab') {
        trapFocus(event, dialog || modal);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => {
      if (!modal) return;
      const closeBtn = modal.querySelector('.sol-lightbox__close');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
      else if (dialog) dialog.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 80);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      if (!document.querySelector('.modal.is-open:not(.sol-lightbox), .mobile-menu.is-open')) {
        document.body.classList.remove('no-scroll');
      }
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') {
        trigger.focus({ preventScroll: true });
      } else {
        const fallbackIndex = pendingIndexRef.current === null ? indexRef.current : pendingIndexRef.current;
        const tab = tabRefs.current[fallbackIndex];
        if (tab && typeof tab.focus === 'function') tab.focus({ preventScroll: true });
      }
      pendingIndexRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox !== null]);

  const openLightbox = (event) => {
    triggerRef.current = event && event.currentTarget ? event.currentTarget : document.activeElement;
    setLightbox(index);
  };

  /* ---- Pointer-driven poster tilt (fine pointers, motion allowed) ---- */
  const handleStageMove = (event) => {
    const stage = stageRef.current;
    if (!stage || reduceMotion || !canUseFinePointer()) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    stage.style.setProperty('--sol-rx', `${((0.5 - y) * 6).toFixed(2)}deg`);
    stage.style.setProperty('--sol-ry', `${((x - 0.5) * 8).toFixed(2)}deg`);
    stage.style.setProperty('--sol-mx', `${(x * 100).toFixed(1)}%`);
    stage.style.setProperty('--sol-my', `${(y * 100).toFixed(1)}%`);
  };

  const handleStageLeave = () => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty('--sol-rx', '0deg');
    stage.style.setProperty('--sol-ry', '0deg');
    stage.style.setProperty('--sol-mx', '50%');
    stage.style.setProperty('--sol-my', '24%');
  };

  /* ---- Tab rail keyboard support (roving tabindex) ---- */
  const handleTabKeyDown = (event) => {
    let next = null;
    if (event.key === 'ArrowRight') next = (index + 1) % total;
    else if (event.key === 'ArrowLeft') next = (index - 1 + total) % total;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = total - 1;
    if (next === null) return;
    event.preventDefault();
    selectProject(next);
    window.requestAnimationFrame(() => {
      const tab = tabRefs.current[next];
      if (tab) tab.focus({ preventScroll: true });
    });
  };

  return (
    <section
      className="section solutions"
      id="giai-phap"
      aria-labelledby="solutions-title"
      ref={sectionRef}
      style={{ '--sol-autoplay': `${AUTOPLAY_MS}ms` }}
      onFocus={(event) => {
        /* Only keyboard-style focus holds the slideshow — a tap or click on a
           tab should keep the tour going on touch screens. */
        let keyboardFocus = false;
        try { keyboardFocus = event.target.matches(':focus-visible'); } catch { keyboardFocus = false; }
        if (keyboardFocus) setFocusHold(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocusHold(false);
          setPlayBoost(false);
        }
      }}
    >
      <div className="solutions__deco" aria-hidden="true">
        <svg className="solutions__corr" viewBox="0 0 520 240" fill="none">
          <path d="M2 24c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 54c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 84c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 114c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 144c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 174c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 204c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="solutions__glow"></span>
      </div>

      <div className="container">
        <div className="solutions__head">
          <div className="section-head section-head--left" data-reveal="">
            <span className="kicker">
              <span className="kicker__num" aria-hidden="true"><svg className="icon"><use href="#i-spark" /></svg></span>
              {ui.kicker}
            </span>
            <h2 className="section-title" id="solutions-title"><span className="solutions__title-pre">{ui.title[0]}</span><em>{ui.title[1]}</em></h2>
          </div>
          <div className="solutions__intro" data-reveal="" style={{ '--delay': '.08s' }}>
            <p>{ui.intro}</p>
            <div className="solutions__meta">
              <span><svg className="icon" aria-hidden="true"><use href="#i-box" /></svg> {ui.metaProjects}</span>
              <span><svg className="icon" aria-hidden="true"><use href="#i-expand" /></svg> {ui.metaHint}</span>
            </div>
          </div>
        </div>

        <div
          className="sol-deck"
          onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHoverHold(true); }}
          onPointerLeave={() => { setHoverHold(false); setPlayBoost(false); }}
        >
          <div className="sol-gallery" data-reveal="">
            <div
              className="sol-stage"
              ref={stageRef}
              style={{ '--accent': active.accent, '--accent-glow': active.glow }}
              onPointerMove={handleStageMove}
              onPointerLeave={handleStageLeave}
            >
              <svg className="sol-stage__waves" viewBox="0 0 600 160" fill="none" aria-hidden="true">
                <path d="M-20 34c50-40 100 40 150 0s100 40 150 0 100 40 150 0 100 40 150 0 100 40 150 0" stroke="currentColor" strokeWidth="1.4" />
                <path d="M-20 70c50-40 100 40 150 0s100 40 150 0 100 40 150 0 100 40 150 0 100 40 150 0" stroke="currentColor" strokeWidth="1.4" />
                <path d="M-20 106c50-40 100 40 150 0s100 40 150 0 100 40 150 0 100 40 150 0 100 40 150 0" stroke="currentColor" strokeWidth="1.4" />
                <path d="M-20 142c50-40 100 40 150 0s100 40 150 0 100 40 150 0 100 40 150 0 100 40 150 0" stroke="currentColor" strokeWidth="1.4" />
              </svg>

              <div className="sol-stage__top">
                <span className="sol-stage__edition"><i aria-hidden="true"></i> {ui.exhibition}</span>
                <span className="sol-stage__sheet">{ui.sheet} <strong>{active.sheet}</strong></span>
              </div>

              <div className="sol-poster">
                <button
                  className="sol-poster__mat"
                  key={active.key}
                  type="button"
                  onClick={openLightbox}
                  aria-label={ui.zoomAria(active.name[lang === 'en' ? 'en' : 'vi'])}
                >
                  <img
                    src={active.img}
                    srcSet={`${active.img.replace(/\.webp$/, '-800.webp')} 800w, ${active.img} 1440w`}
                    sizes="(max-width: 440px) 216px, (max-width: 600px) 260px, (max-width: 760px) 276px, (max-width: 920px) 330px, 322px"
                    alt={active.alt[lang === 'en' ? 'en' : 'vi']}
                    width={1440}
                    height={2000}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  <span className="sol-poster__zoom" aria-hidden="true">
                    <svg className="icon"><use href="#i-expand" /></svg> {ui.zoom}
                  </span>
                </button>
              </div>

              <div className="sol-stage__foot">
                <button className="sol-arrow" type="button" onClick={() => selectProject(index - 1)} aria-label={ui.prev}>
                  <svg className="icon" aria-hidden="true"><use href="#i-chevron-left" /></svg>
                </button>
                <span className="sol-stage__count" aria-hidden="true"><strong>{pad2(index + 1)}</strong><i>/</i>{pad2(total)}</span>
                <button className="sol-arrow" type="button" onClick={() => selectProject(index + 1)} aria-label={ui.next}>
                  <svg className="icon" aria-hidden="true"><use href="#i-chevron-right" /></svg>
                </button>
              </div>
            </div>

            <div className="sol-info" style={{ '--accent': active.accent, '--accent-glow': active.glow }}>
              <span className="sol-info__ghost" aria-hidden="true" key={`ghost-${index}`}>{pad2(index + 1)}</span>
              <div className="sol-info__top">
                <span className="sol-info__tag">{active.tag[lang === 'en' ? 'en' : 'vi']}</span>
                <span className="sol-info__sheet">{ui.posterOf(active.sheet)}</span>
                {!reduceMotion ? (
                  <button
                    className="sol-play"
                    type="button"
                    aria-pressed={playing}
                    onClick={togglePlaying}
                    title={playing ? ui.pauseTitle : ui.autoTitle}
                  >
                    <svg className="icon" aria-hidden="true"><use href={playing ? '#i-pause' : '#i-play'} /></svg>
                    <span>{playing ? ui.pause : ui.auto}</span>
                  </button>
                ) : null}
              </div>

              <div className="sol-info__body" id="sol-panel" role="tabpanel" aria-labelledby={activeTabId} key={active.key}>
                <h3 className="sol-info__title">
                  {active.title[lang === 'en' ? 'en' : 'vi'][0]} <em>{active.title[lang === 'en' ? 'en' : 'vi'][1]}</em>
                </h3>
                <p className="sol-info__lead">{active.sub[lang === 'en' ? 'en' : 'vi']}</p>
                <ul className="sol-points">
                  {active.points[lang === 'en' ? 'en' : 'vi'].map((point, pointIndex) => (
                    <li key={pointIndex}>
                      <span className="sol-points__mark" aria-hidden="true"><svg className="icon"><use href="#i-check" /></svg></span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="sol-metrics">
                  {active.metrics[lang === 'en' ? 'en' : 'vi'].map(([value, label], metricIndex) => (
                    <div className="sol-metric" key={metricIndex}>
                      <strong>{value}</strong>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
                {active.award ? (
                  <p className="sol-award">
                    <svg className="icon" aria-hidden="true"><use href="#i-spark" /></svg>
                    <span>{active.award[lang === 'en' ? 'en' : 'vi']}</span>
                  </p>
                ) : null}
                <div className="sol-actions">
                  <button className="btn btn--ink" type="button" onClick={openLightbox}>
                    {ui.open}
                    <span className="btn__orb"><svg className="icon" aria-hidden="true"><use href="#i-expand" /></svg></span>
                  </button>
                  <a className="link-arrow" href="/lien-he">
                    {ui.cta} <svg className="icon" aria-hidden="true"><use href="#i-arrow" /></svg>
                  </a>
                </div>
              </div>
            </div>
          </div>

        <div className="sol-rail" data-reveal="" style={{ '--delay': '.1s' }}>
          <div className="sol-rail__bar">
            <span className="sol-rail__label"><svg className="icon" aria-hidden="true"><use href="#i-box" /></svg> {ui.rail}</span>
            <span className="sol-progress" aria-hidden="true">
              <span className={progressRunning ? 'sol-progress__bar is-running' : 'sol-progress__bar'} key={`${index}-${progressRunning}`} />
            </span>
          </div>
          <div className="sol-tabs" role="tablist" aria-label={ui.tabsAria} ref={tabsRef} onKeyDown={handleTabKeyDown}>
            {PROJECTS.map((project, projectIndex) => {
              const selected = projectIndex === index;
              const localizedName = project.name[lang === 'en' ? 'en' : 'vi'];
              return (
                <button
                  className="sol-tab"
                  type="button"
                  role="tab"
                  id={`sol-tab-${project.key}`}
                  aria-selected={selected ? 'true' : 'false'}
                  aria-controls="sol-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectProject(projectIndex)}
                  key={project.key}
                  ref={(node) => { tabRefs.current[projectIndex] = node; }}
                  style={{ '--accent': project.accent }}
                >
                  <span className="sol-tab__thumb">
                    <img src={project.thumb} alt="" width={240} height={333} loading="lazy" decoding="async" draggable={false} />
                  </span>
                  <span className="sol-tab__text">
                    <span className="sol-tab__idx">{pad2(projectIndex + 1)}</span>
                    <span className="sol-tab__name">{localizedName}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        </div>
      </div>

      {lb ? createPortal(
        <div className="modal is-open sol-lightbox" ref={modalRef} aria-hidden="false">
          <div className="modal__backdrop" onClick={closeLightbox}></div>
          <div
            className="modal__dialog sol-lightbox__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="solLbTitle"
            tabIndex={-1}
          >
            <button className="modal__close modal__close--light sol-lightbox__close" type="button" onClick={closeLightbox} aria-label={ui.lbClose}>
              <svg className="icon" aria-hidden="true"><use href="#i-close" /></svg>
            </button>
            <div className="sol-lightbox__media" key={lb.key}>
              <img
                src={lb.img}
                srcSet={`${lb.img.replace(/\.webp$/, '-800.webp')} 800w, ${lb.img} 1440w`}
                sizes="(max-width: 760px) 92vw, 520px"
                alt={lb.alt[lang === 'en' ? 'en' : 'vi']}
                width={1440}
                height={2000}
                decoding="async"
                draggable={false}
              />
            </div>
            <div className="sol-lightbox__bar">
              <button className="sol-arrow" type="button" onClick={() => setLightbox((lightbox - 1 + total) % total)} aria-label={ui.lbPrev}>
                <svg className="icon" aria-hidden="true"><use href="#i-chevron-left" /></svg>
              </button>
              <div className="sol-lightbox__meta">
                <span className="sol-lightbox__idx">{ui.lbIndex(lightbox, total, lb.sheet)}</span>
                <strong className="sol-lightbox__title" id="solLbTitle">
                  {lb.title[lang === 'en' ? 'en' : 'vi'][0]} <em>{lb.title[lang === 'en' ? 'en' : 'vi'][1]}</em>
                </strong>
              </div>
              <button className="sol-arrow" type="button" onClick={() => setLightbox((lightbox + 1) % total)} aria-label={ui.lbNext}>
                <svg className="icon" aria-hidden="true"><use href="#i-chevron-right" /></svg>
              </button>
            </div>
          </div>
        </div>,
        document.body
      ) : null}
    </section>
  );
}
