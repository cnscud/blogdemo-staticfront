import { ArticleList } from '../components/ArticleList';
import { Pagination } from '../components/Pagination';
import { PublicNav } from '../components/PublicNav';
import { SidebarFacets } from '../components/SidebarFacets';
import { SiteFooter } from '../components/SiteFooter';
import { fetchArchiveFacets, fetchCategoryFacets, fetchSiteInfo } from '../lib/api/site';
import { fetchHomePosts } from '../lib/api/posts';
import { defaultPublicSiteInfo } from '../lib/siteDefaults';
import { buildPublicSiteMetadata } from '../lib/siteMetadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPublicSiteMetadata();
}

export default async function HomePage() {
  const [site, categories, archives, posts] = await Promise.all([
    fetchSiteInfo(),
    fetchCategoryFacets(),
    fetchArchiveFacets(),
    fetchHomePosts(),
  ]);

  const safeSite = site ?? defaultPublicSiteInfo;
  const safeCategories = categories ?? [];
  const safeArchives = archives ?? [];
  const safePosts = posts ?? [];

  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={safeSite.siteName} current="home" customLinks={safeSite.customLinks} />
          <header className="hero">
            <h1>{safeSite.siteName}</h1>
            <p className="hero-description">{safeSite.siteDescription}</p>
          </header>
        </div>

        <main className="page-layout">
          <aside className="sidebar">
            <SidebarFacets title="分类" items={safeCategories} basePath="category" includeAllItem />
            <SidebarFacets title="年份归档" items={safeArchives} basePath="archive" />
          </aside>

          <section className="content-area">
            <div className="article-list-container">
              <ArticleList posts={safePosts} />
            </div>
            <Pagination page={1} hasPrevious={false} hasNext={true} />
          </section>
        </main>
      </div>

      <div className="public-page-footer">
        <SiteFooter totalVisitCount={safeSite.totalVisitCount} filingText={safeSite.filingText} filingUrl={safeSite.filingUrl} />
      </div>
    </div>
  );
}
