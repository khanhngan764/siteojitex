import { PageLayout } from './PageLayout.jsx';
import { PageBreadcrumb } from '../components/layout/PageBreadcrumb.jsx';
import { Members } from '../components/sections/Members.jsx';
import { STANDALONE_PAGES } from '../lib/routes.js';

const PAGE = STANDALONE_PAGES['thanh-vien'];

/**
 * Trang riêng "Thành viên" (`/thanh-vien`): bản đồ mạng lưới + thẻ thành viên.
 */
export function MembersPage({ data }) {
  return (
    <PageLayout data={data} standalone title={PAGE.title}>
      <div className="page-standalone" data-page="thanh-vien">
        <PageBreadcrumb current={PAGE.label} />
        <Members members={data.members} />
      </div>
    </PageLayout>
  );
}
