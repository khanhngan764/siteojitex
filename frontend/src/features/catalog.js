import { $, $$ } from "../lib/dom.js";

function isEn() { return document.documentElement.lang === "en"; }
function tProd(p) {
  if (!isEn() || !p.en) return p;
  return { ...p, ...p.en, catLabel: p.catLabelEn || p.en.catLabel || p.catLabel };
}

export function initCatalog({ products, overlays }) {
  const productModal = $("#productModal");
  const productByKey = new Map(products.map((product) => [product.key, product]));
  const controller = new AbortController();
  const { signal } = controller;

  function openProduct(key, trigger) {
    const base = productByKey.get(key);
    if (!base || !productModal) return;
    const product = tProd(base);
    $("#pmCat").textContent = product.catLabel;
    $("#pmTitle").textContent = product.title;
    $("#pmDesc").textContent = product.desc;
    const pmImg = $("#pmImg");
    pmImg.src = product.img;
    pmImg.alt = isEn() ? (product.title + " - Ojitex packaging solution") : (product.title + " - giải pháp bao bì Ojitex");
    $("#pmPoints").innerHTML = product.points
      .map((point) => '<li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span>' + point + '</span></li>')
      .join("");
    $("#pmApps").innerHTML = product.apps.map((app) => "<span>" + app + "</span>").join("");
    productModal.dataset.product = key;
    overlays.openModal(productModal, trigger);
  }

  $$("[data-open-product]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openProduct(trigger.getAttribute("data-open-product"), trigger);
    }, { signal });
  });

  return { openProduct, dispose() { controller.abort(); } };
}
