import { PageLayout } from './PageLayout.jsx';
import { Hero } from '../components/sections/Hero.jsx';
import { About } from '../components/sections/About.jsx';
import { Products } from '../components/sections/Products.jsx';
import { Solutions } from '../components/sections/Solutions.jsx';
import { Members } from '../components/sections/Members.jsx';
import { News } from '../components/sections/News.jsx';
import { Contact } from '../components/sections/Contact.jsx';

/**
 * Trang chủ (`/`): a concise overview of the site — hero, a trimmed About,
 * product preview, the packaging-improvement gallery, member-network teaser,
 * news preview and a compact contact band. Each section links to its dedicated
 * standalone page, which is the single home for the full content (catalogue,
 * 8 member cards, full news cards, the complete tour and the contact form).
 */
export function HomePage({ data }) {
  return (
    <PageLayout data={data}>
      <Hero stats={data.stats} />
      <About compact />
      <Products products={data.products} filters={data.productFilters} categories={data.productCategories} preview />
      <Solutions />
      <Members members={data.members} teaser />
      <News news={data.news} preview />
      <Contact band />
    </PageLayout>
  );
}
