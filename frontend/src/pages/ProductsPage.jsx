import { useMemo } from 'react';
import { PageLayout } from './PageLayout.jsx';
import { PageBreadcrumb } from '../components/layout/PageBreadcrumb.jsx';
import { Products } from '../components/sections/Products.jsx';
import { STANDALONE_PAGES } from '../lib/routes.js';
import { useRouteLocation } from '../lib/routeContext.jsx';

const PAGE = STANDALONE_PAGES['san-pham'];

/**
 * Trang riêng "Sản phẩm" (`/san-pham`): toàn bộ danh mục (bộ lọc + 44 sản
 * phẩm + modal chi tiết). `?category=<key>` mở sẵn bộ lọc tương ứng khi đi từ
 * các thẻ danh mục ở trang chủ.
 */
export function ProductsPage({ data }) {
  const location = useRouteLocation();
  const initialFilter = useMemo(() => {
    try {
      return new URLSearchParams(location.search || '').get('category') || 'all';
    } catch {
      return 'all';
    }
  }, [location.search]);

  return (
    <PageLayout data={data} standalone title={PAGE.title}>
      <div className="page-standalone" data-page="san-pham">
        <PageBreadcrumb current={PAGE.label} />
        <Products
          products={data.products}
          filters={data.productFilters}
          categories={data.productCategories}
          initialFilter={initialFilter}
          standalone
        />
      </div>
    </PageLayout>
  );
}
