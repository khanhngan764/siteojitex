import { PageLayout } from './PageLayout.jsx';
import { PageBreadcrumb } from '../components/layout/PageBreadcrumb.jsx';
import { News } from '../components/sections/News.jsx';
import { STANDALONE_PAGES } from '../lib/routes.js';

const PAGE = STANDALONE_PAGES['tin-tuc'];

/**
 * Trang riêng "Tin tức" (`/tin-tuc`): tin nổi bật + tin bên cạnh + modal bài viết.
 */
export function NewsPage({ data }) {
  return (
    <PageLayout data={data} standalone title={PAGE.title}>
      <div className="page-standalone" data-page="tin-tuc">
        <PageBreadcrumb current={PAGE.label} />
        <News news={data.news} />
      </div>
    </PageLayout>
  );
}
