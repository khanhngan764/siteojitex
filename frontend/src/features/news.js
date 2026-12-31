import { $, $$ } from "../lib/dom.js";
import { REDUCE_MOTION } from "../lib/motion.js";

/**
 * Bản dịch tiếng Anh cho các bài tin (khoá trùng với key trong
 * backend/src/data/news.js). Gồm cả thân bài đầy đủ để chế độ "Xem chi tiết"
 * hiển thị trọn bài bằng tiếng Anh khi người dùng đang ở EN.
 */
const EN = {
  anniversary: {
    tag: "Event",
    read: "4 min read",
    cardTitle: "Ojitex’s 25th Anniversary: A Quarter-Century Journey of Creating Value",
    modalTitle: "25th Anniversary of Ojitex – A Quarter-Century Journey of Creating Value",
    imgAlt: "Ojitex leaders and employees at the company’s 25th anniversary celebration",
    modalImgAlt: "Ojitex leaders and employees at the 25th anniversary celebration",
    mediaAriaLabel: "Read: 25th Anniversary of Ojitex",
    excerpt: "Under the theme “Green Legacy – Bright Future”, Ojitex looks back on its 25-year journey and honours the people who made this proud milestone possible.",
    lead: "Ojitex (Vietnam) Co., Ltd. solemnly held its 25th Anniversary celebration under the theme “Green Legacy – Bright Future”, marking an important milestone in its journey of building and growing.",
    body: [
      "<p>On 15 November 2025, in a solemn and proud atmosphere, Ojitex welcomed distinguished guests, representatives of Oji Holdings Group and generations of staff who have accompanied the company over the past 25 years. It was an occasion to honour the persistent efforts, solidarity and unwavering dedication of the entire team.</p>",
      "<p>Over a quarter of a century, Ojitex has steadily made its mark by expanding its factories, investing in modern technology, improving products and building advanced quality management systems. The company has also remained committed to sustainable development, enhancing value for customers and contributing positively to the community.</p>",
      "<blockquote>“We don’t just make cartons – we create optimal packaging solutions for your business.”</blockquote>",
      "<p>The celebration was also a promise for the road ahead: to keep innovating, automating and pioneering green packaging solutions, so that today’s 25-year legacy becomes the foundation for a stronger future.</p>"
    ]
  },
  safety: {
    tag: "Safety",
    read: "3 min read",
    cardTitle: "OAP Safety Officers Meeting 2025: Raising Safety Standards, Stepping Confidently into the Future",
    modalTitle: "OAP Safety Officers Meeting 2025",
    imgAlt: "OAP Safety Officers Meeting 2025 of Oji Holdings Group",
    modalImgAlt: "OAP Safety Officers Meeting 2025 of Oji Holdings Group",
    mediaAriaLabel: "Read: OAP Safety Officers Meeting 2025",
    excerpt: "Ojitex Vietnam joins other units in the Group to share experience and set the safety direction for 2025.",
    lead: "On 20 February 2025, Oji Holdings Group held its OAP Safety Officers Meeting 2025 with the participation of units across the region, including Ojitex Vietnam.",
    body: [
      "<p>The programme reviewed safety results for 2024 and agreed on targets for the period ahead. OAP safety officers came together to share and connect, spreading best practices throughout the system.</p>",
      "<p><strong>Key contents:</strong> reviewing accidents and safety work at each factory; setting the 2025 direction focused on reducing risks, standardising processes and promoting technology in safety management; and sharing effective safety initiatives and models among units.</p>",
      "<p>Representatives of Ojitex Vietnam reported the company’s 2024 safety results, shared experience in periodic Safety Patrols and proposed solutions to raise safety awareness through visual training.</p>",
      "<p>The meeting demonstrated the strong commitment of the entire OAP system to building a safe, compliant and sustainable working environment. Ojitex Vietnam will continue to implement key programmes and drive continuous improvement to meet its 2025 safety targets.</p>"
    ]
  },
  trip: {
    tag: "Culture",
    read: "3 min read",
    cardTitle: "Connecting Journey – Company Trip 2025",
    modalTitle: "Connecting Journey – Company Trip 2025",
    imgAlt: "Ojitex employees joining team-building activities on Nha Trang beach",
    modalImgAlt: "Ojitex employees joining team-building activities on Nha Trang beach",
    mediaAriaLabel: "Read: Connecting Journey – Company Trip 2025",
    excerpt: "The three plants in Bien Hoa – Binh Duong – Long Thanh set off together for Nha Trang, continuing the story of solidarity.",
    lead: "In June 2025, Ojitex members from the three plants in Bien Hoa – Binh Duong – Long Thanh set off together for the coastal city of Nha Trang, continuing the story of solidarity of the Ojitex family.",
    body: [
      "<p>After a year of dedicated work, the annual trip is a time to rest, relax and grow closer after months of tireless effort. From the very first moments, a lively atmosphere accompanied the whole journey.</p>",
      "<p><strong>Beach team building</strong> with physical games helped sharpen teamwork and coordination. The warm <strong>gala dinner</strong> was where departments brought creative, surprising home-grown performances. The whole group also explored the local nature and culture.</p>",
      "<blockquote>The most special thing about the trip was the bond – as people understood each other better, bridged the gaps between departments and looked together toward the goals ahead.</blockquote>",
      "<p>For Ojitex, this is not just an annual activity but proof of its corporate culture: solidarity – sharing – growth. That is the foundation for the company to keep moving forward and achieving bigger goals in the years to come.</p>"
    ]
  }
};

const LABELS = {
  vi: { more: "Xem chi tiết", less: "Thu gọn", full: "Bài viết đầy đủ", source: "Nguồn:" },
  en: { more: "View details", less: "Collapse", full: "Full article", source: "Source:" }
};

function isEn() { return document.documentElement.lang === "en"; }
function tNews(a) { const m = isEn() ? EN[a.key] : null; return m ? { ...a, ...m } : a; }

/* Đoạn trích ngắn ở chế độ tóm tắt: lấy chữ thuần từ đoạn mở đầu của bài. */
function plainText(html) {
  const holder = document.createElement("div");
  holder.innerHTML = html;
  return holder.textContent.replace(/\s+/g, " ").trim();
}

export function initNews({ news, overlays }) {
  const newsModal = $("#newsModal");
  const content = $("#nmContent");
  const full = $("#nmFull");
  const teaser = $("#nmTeaser");
  const body = $("#nmBody");
  const more = $("#nmMore");
  const moreLabel = $("#nmMoreLabel");
  const moreIcon = more ? $("use", more) : null;
  const fullMark = $("#nmFullMark");
  const source = $("#nmSource");
  const sourcePrefix = $("#nmSourcePrefix");
  const progress = $("#nmProgress");
  const articleByKey = new Map(news.map((article) => [article.key, article]));
  const controller = new AbortController();
  const { signal } = controller;
  let expanded = false;

  /* Thanh tiến độ đọc (đặt dưới ảnh bìa) — chỉ hiện khi đã mở toàn bài. */
  function syncProgress() {
    if (!progress) return;
    let ratio = 0;
    if (expanded && content) {
      const max = content.scrollHeight - content.clientHeight;
      ratio = max <= 1 ? 1 : Math.min(1, Math.max(0, content.scrollTop / max));
    }
    progress.style.transform = `scaleX(${ratio})`;
  }

  /* Vẽ lại trạng thái tóm tắt / đầy đủ của modal hiện tại. */
  function paint({ scroll = false, focus = false } = {}) {
    const labels = LABELS[isEn() ? "en" : "vi"];
    newsModal.classList.toggle("is-expanded", expanded);
    if (full) full.hidden = !expanded;
    if (teaser) teaser.hidden = expanded;
    if (more) more.setAttribute("aria-expanded", String(expanded));
    if (moreLabel) moreLabel.textContent = expanded ? labels.less : labels.more;
    if (moreIcon) moreIcon.setAttribute("href", expanded ? "#i-chevron-up" : "#i-arrow");
    if (fullMark) fullMark.textContent = labels.full;
    if (sourcePrefix) sourcePrefix.textContent = labels.source;
    if (content) {
      if (scroll) content.scrollTo({ top: 0, behavior: REDUCE_MOTION ? "auto" : "smooth" });
      else content.scrollTop = 0;
    }
    /* Đưa focus vào vùng bài viết để người dùng bàn phím / trình đọc màn hình
       đọc tiếp từ đầu bài (hoặc từ phần tóm tắt khi thu gọn). */
    if (focus && content) content.focus({ preventScroll: true });
    syncProgress();
  }

  function setExpanded(next) {
    if (expanded === next) return;
    expanded = next;
    paint({ scroll: true, focus: true });
  }

  function openNews(key, trigger) {
    const base = articleByKey.get(key);
    if (!base || !newsModal) return;
    const article = tNews(base);
    $("#nmTag").textContent = article.tag;
    $("#nmDate").textContent = article.date;
    $("#nmRead").textContent = article.read;
    const nmImg = $("#nmImg");
    nmImg.src = article.img;
    nmImg.alt = article.modalImgAlt || article.imgAlt;
    $("#nmTitle").textContent = article.modalTitle;
    $("#nmLead").textContent = article.lead;
    if (teaser) teaser.textContent = article.body.length ? plainText(article.body[0]) : "";
    if (body) body.innerHTML = article.body.join("");
    if (source) source.href = article.link;
    expanded = false;
    paint();
    overlays.openModal(newsModal, trigger);
  }

  if (more) more.addEventListener("click", () => setExpanded(!expanded), { signal });
  if (content) content.addEventListener("scroll", syncProgress, { passive: true, signal });
  window.addEventListener("resize", syncProgress, { signal });

  $$("[data-open-news]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openNews(trigger.getAttribute("data-open-news"), trigger);
    }, { signal });
  });

  return { openNews, dispose() { controller.abort(); } };
}
