import { PageLayout } from './PageLayout.jsx';
import { PageBreadcrumb } from '../components/layout/PageBreadcrumb.jsx';
import { Contact } from '../components/sections/Contact.jsx';
import { STANDALONE_PAGES } from '../lib/routes.js';

const PAGE = STANDALONE_PAGES['lien-he'];

/**
 * Trang riêng "Liên hệ" (`/lien-he`): thông tin tư vấn + form yêu cầu (mô phỏng).
 * Hỗ trợ `?quote=<productKey>` để điền sẵn yêu cầu báo giá từ modal sản phẩm.
 */
export function ContactPage({ data }) {
  return (
    <PageLayout data={data} standalone title={PAGE.title}>
      <div className="page-standalone" data-page="lien-he">
        <PageBreadcrumb current={PAGE.label} />
        <Contact />
      </div>
    </PageLayout>
  );
}
