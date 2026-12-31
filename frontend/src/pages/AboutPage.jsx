import { PageLayout } from './PageLayout.jsx';
import { PageBreadcrumb } from '../components/layout/PageBreadcrumb.jsx';
import { Hero } from '../components/sections/Hero.jsx';
import { About } from '../components/sections/About.jsx';
import { AboutTopic } from '../components/sections/AboutTopic.jsx';
import { Tour } from '../components/sections/Tour.jsx';
import { STANDALONE_PAGES } from '../lib/routes.js';

const PAGE = STANDALONE_PAGES['gioi-thieu'];

/**
 * Trang riêng "Giới thiệu" (`/gioi-thieu`): hero + câu chuyện Ojitex +
 * khoảnh khắc (carousel). Dùng chung header/footer; menu trỏ sang các trang riêng.
 */
export function AboutPage({ data }) {
  return (
    <PageLayout data={data} standalone title={PAGE.title}>
      <div className="page-standalone" data-page="gioi-thieu">
        <PageBreadcrumb current={PAGE.label} currentAs="p" />
        <Hero stats={data.stats} standalone />
        <About standalone />
        <AboutTopic />
        <Tour />
      </div>
    </PageLayout>
  );
}
