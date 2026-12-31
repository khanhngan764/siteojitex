import { useEffect, useRef, useState } from 'react';
import { pageHref } from '../../lib/routes.js';
import { replaceUrl } from '../../lib/router.js';
import { useLang } from '../../i18n/index.jsx';
import { TiltCard } from '../motion/TiltCard.jsx';
import { Magnetic } from '../motion/Magnetic.jsx';

const FILTER_EN = { all: 'All' };
const SHORT_CAT = {
  vi: { rsc: 'RSC', wrap: 'Wrap around', special: 'Chuyên dụng', flute: 'Tấm sóng' },
  en: { rsc: 'RSC', wrap: 'Wrap around', special: 'Specialty', flute: 'Flute sheets' }
};
/* The home page is a compact showcase: one featured product per category. */
const PREVIEW_PER_GROUP = 1;
const FULL_CATALOGUE = '/san-pham';

/** Group the flat product list by the categories supplied by the API. */
function buildGroups(products, categories) {
  const order = categories.length
    ? categories
    : Array.from(new Set(products.map((product) => product.category))).map((key) => {
        const sample = products.find((product) => product.category === key);
        return { key, label: sample.catLabel, labelEn: sample.catLabelEn, desc: '', descEn: '' };
      });
  return order
    .map((category) => ({
      key: category.key,
      label: category.label,
      labelEn: category.labelEn || category.label,
      desc: category.desc || '',
      descEn: category.descEn || category.desc || '',
      items: products.filter((product) => product.category === category.key)
    }))
    .filter((group) => group.items.length > 0);
}

function ProductCard({ product, en, entering, hidden, onAnimationEnd }) {
  const t = en && product.en ? product.en : null;
  const title = (t && t.title) || product.title;
  const cardDesc = (t && t.cardDesc) || product.cardDesc;
  const tags = (t && t.tags) || product.tags;
  const imgAlt = (t && t.imgAlt) || product.imgAlt;
  const catLabel = SHORT_CAT[en ? 'en' : 'vi'][product.category] || (en ? (product.catLabelEn || product.catLabel) : product.catLabel);
  const ariaLabel = en ? `View details: ${title}` : `Xem chi tiết ${title}`;

  return (
    <div
      className={entering ? 'product-item is-entering' : 'product-item'}
      data-category={product.category}
      data-product-key={product.key}
      hidden={hidden}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onAnimationEnd(product.key);
      }}
    >
      <TiltCard className="product-tilt" max={7} scale={1.015}>
        <button className="product-card" type="button" data-open-product={product.key} aria-label={ariaLabel}>
          <span className="product-card__media" style={{ '--tile': product.tile }}>
            <span className="product-card__cat">{catLabel}</span>
            <span className="product-card__idx">{product.idx}</span>
            <img src={product.img} alt={imgAlt} width={product.imgWidth} height={product.imgHeight} loading="lazy" decoding="async" />
          </span>
          <span className="product-card__body">
            <span className="product-card__top"><span className="product-card__title">{title}</span><span className="round-arrow"><svg className="icon"><use href="#i-arrow-up-right" /></svg></span></span>
            <span className="product-card__desc">{cardDesc}</span>
            <span className="product-card__tags">
              {tags.map((tag) => <span key={tag}>{tag}</span>)}
            </span>
          </span>
        </button>
      </TiltCard>
    </div>
  );
}

/**
 * Products section (#san-pham).
 *
 * - Home (`preview`): a compact showcase with one featured product per
 *   category (in the same group order) and one main call-to-action to the
 *   full catalogue plus a secondary design-request link. No category pill row
 *   and no per-group CTA tiles, so each line is named only once.
 * - Standalone `/san-pham` (`standalone`): the complete catalogue with
 *   category filters and every product. The optional `initialFilter` comes
 *   from `?category=<key>` so `/san-pham?category=<key>` deep links open a
 *   pre-filtered view.
 *
 * Cards and filters are rendered from GET /api/products; clicking a card is
 * handled by features/catalog.js.
 */
export function Products({
  products,
  filters,
  categories = [],
  standalone = false,
  preview = false,
  initialFilter = 'all'
}) {
  const { lang } = useLang();
  const en = lang === 'en';
  const groups = buildGroups(products, categories);
  const totalLabel = en ? `${products.length} products` : `${products.length} sản phẩm`;
  const categoryLabel = en ? `${groups.length} categories` : `${groups.length} danh mục`;
  const previewCount = groups.reduce((total, group) => total + Math.min(group.items.length, PREVIEW_PER_GROUP), 0);

  const normalizeFilter = (value) => {
    if (value === 'all') return 'all';
    return filters.some((filter) => filter.key === value) ? value : 'all';
  };
  const [activeFilter, setActiveFilter] = useState(() => (preview ? 'all' : normalizeFilter(initialFilter)));
  const [entering, setEntering] = useState(() => new Set());
  const activeRef = useRef(activeFilter);
  activeRef.current = activeFilter;

  const newlyVisible = (prev, next) => {
    const keys = new Set();
    if (prev === next) return keys;
    products.forEach((product) => {
      const wasVisible = prev === 'all' || product.category === prev;
      const willShow = next === 'all' || product.category === next;
      if (willShow && !wasVisible) keys.add(product.key);
    });
    return keys;
  };

  /* Follow external query changes (header menu, Back/Forward, deep link). */
  useEffect(() => {
    if (preview) return;
    const next = initialFilter === 'all'
      ? 'all'
      : (filters.some((filter) => filter.key === initialFilter) ? initialFilter : 'all');
    const prev = activeRef.current;
    if (prev === next) return;
    activeRef.current = next;
    setEntering(newlyVisible(prev, next));
    setActiveFilter(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFilter, preview, products, filters]);

  const handleFilterClick = (key) => {
    if (preview || key === activeFilter) return;
    const prev = activeFilter;
    activeRef.current = key;
    setEntering(newlyVisible(prev, key));
    setActiveFilter(key);
    if (standalone) {
      const path = window.location.pathname || FULL_CATALOGUE;
      replaceUrl(path + (key === 'all' ? '' : `?category=${encodeURIComponent(key)}`));
    }
  };

  const handleEnteringEnd = (key) => {
    setEntering((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  };

  const filterLabel = (filter) => (en ? (filter.labelEn || FILTER_EN[filter.key] || filter.label) : filter.label);

  return (
    <section
      className={preview ? 'section section--dark products products--preview' : 'section section--dark products'}
      id="san-pham"
      data-mode={preview ? 'preview' : 'full'}
      aria-labelledby="products-title"
    >
      <div className="products__deco" aria-hidden="true">
        <svg className="products__corr" viewBox="0 0 520 240" fill="none">
          <path d="M2 24c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 54c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 84c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 114c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 144c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 174c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 204c43-34 86 34 129 0s86 34 129 0 86 34 129 0 86 34 129 0" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="products__glow"></span>
      </div>

      <div className="container">
        <div className="products__head">
          <div className="section-head section-head--left section-head--onDark" data-reveal="">
            <span className="kicker kicker--lime"><span className="kicker__num">02</span> {en ? 'Products' : 'Sản phẩm'}</span>
            <h2 className="section-title" id="products-title">{en ? <>Comprehensive <em>packaging</em><br />solutions for every industry.</> : <>Giải pháp bao bì <em>toàn diện</em><br />cho mọi ngành hàng.</>}</h2>
          </div>
          <div className="products__intro" data-reveal="" style={{ '--delay': '.08s' }}>
            <p>{en
              ? 'Our range is grouped into four core lines: high-tech printed RSC cartons, wrap-around cartons, special packaging products and corrugated flute sheets — each tailored to protect products, optimize operations and elevate your brand.'
              : 'Danh mục sản phẩm được nhóm theo bốn dòng chủ lực: Sản phẩm in Công nghệ cao RSC, Wrap around carton, Các sản phẩm Chuyên dụng khác và Các loại tấm sóng — mỗi giải pháp đều được thiết kế riêng để bảo vệ sản phẩm, tối ưu vận hành và nâng tầm thương hiệu.'}</p>
            <div className="products__meta">
              <span><svg className="icon"><use href="#i-box" /></svg> {categoryLabel}</span>
              <span><svg className="icon"><use href="#i-spark" /></svg> {totalLabel}</span>
              <span><svg className="icon"><use href="#i-spark" /></svg> {en ? 'Custom-designed on request' : 'Thiết kế theo yêu cầu'}</span>
            </div>
          </div>
        </div>

        {preview ? null : (
          <div className="filters" role="group" aria-label={en ? 'Filter products by category' : 'Lọc sản phẩm theo danh mục'} data-reveal="">
            {filters.map((filter) => {
              const active = filter.key === activeFilter;
              return (
                <button
                  className={active ? 'filter-btn is-active' : 'filter-btn'}
                  type="button"
                  data-filter={filter.key}
                  aria-pressed={active ? 'true' : 'false'}
                  onClick={() => handleFilterClick(filter.key)}
                  key={filter.key}
                >
                  {filterLabel(filter)} <span>{String(filter.count).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
        )}

        {preview ? (
          <div className="product-grid product-grid--preview" id="productGrid">
            {groups.map((group) => (
              group.items.slice(0, PREVIEW_PER_GROUP).map((product) => (
                <ProductCard
                  key={product.key}
                  product={product}
                  en={en}
                  entering={false}
                  hidden={false}
                  onAnimationEnd={handleEnteringEnd}
                />
              ))
            ))}
          </div>
        ) : (
          <div className="product-grid" id="productGrid">
            {groups.map((group, groupIndex) => {
              const groupTitle = en ? group.labelEn : group.label;
              const groupDesc = en ? group.descEn : group.desc;
              const groupHidden = activeFilter !== 'all' && activeFilter !== group.key;
              return (
                <section
                  className="product-group"
                  data-group={group.key}
                  key={group.key}
                  hidden={groupHidden}
                  aria-labelledby={`product-group-${group.key}`}
                >
                  <header className="product-group__head">
                    <div className="product-group__heading">
                      <span className="product-group__num" aria-hidden="true">{String(groupIndex + 1).padStart(2, '0')}</span>
                      <h3 className="product-group__title" id={`product-group-${group.key}`}>{groupTitle}</h3>
                      <span className="product-group__count">{group.items.length} {en ? (group.items.length === 1 ? 'product' : 'products') : 'sản phẩm'}</span>
                    </div>
                    {groupDesc ? <p className="product-group__desc">{groupDesc}</p> : null}
                  </header>

                  <div className="product-group__grid">
                    {group.items.map((product) => (
                      <ProductCard
                        key={product.key}
                        product={product}
                        en={en}
                        entering={entering.has(product.key)}
                        hidden={activeFilter !== 'all' && product.category !== activeFilter}
                        onAnimationEnd={handleEnteringEnd}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <div className="products__foot" data-reveal="">
          {preview ? (
            <p>{en
              ? <>Showing <strong>{previewCount} featured products</strong> — one per category — out of {products.length}. Open the full catalogue to filter by category and explore every product.</>
              : <>Đang xem <strong>{previewCount} sản phẩm tiêu biểu</strong> — mỗi dòng một sản phẩm — trong {products.length} sản phẩm. Mở danh mục đầy đủ để lọc theo từng dòng và xem tất cả.</>}</p>
          ) : (
            <p>{en ? <>Can't find the right solution? <strong>The Ojitex team will design one for you.</strong></> : <>Chưa tìm thấy giải pháp phù hợp? <strong>Đội ngũ Ojitex sẽ thiết kế riêng cho bạn.</strong></>}</p>
          )}
          <div className="products__foot-actions">
            {preview ? (
              <Magnetic strength={0.2} className="magnetic-cta">
                <a className="btn btn--lime" href={FULL_CATALOGUE}>{en ? `View all ${products.length} products` : `Xem tất cả ${products.length} sản phẩm`} <span className="btn__orb btn__orb--ink"><svg className="icon"><use href="#i-arrow" /></svg></span></a>
              </Magnetic>
            ) : null}
            <Magnetic strength={0.2} className="magnetic-cta">
              <a className={preview ? 'btn btn--outline' : 'btn btn--lime'} href={pageHref('#lien-he', standalone)}>{en ? 'Request a design' : 'Đặt yêu cầu thiết kế'} <span className="btn__orb btn__orb--ink"><svg className="icon"><use href="#i-arrow" /></svg></span></a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
