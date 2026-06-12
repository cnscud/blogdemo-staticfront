import { ArticleList } from '../../../components/ArticleList';
import { Pagination } from '../../../components/Pagination';
import { PublicNav } from '../../../components/PublicNav';
import { SidebarFacets } from '../../../components/SidebarFacets';
import { SiteFooter } from '../../../components/SiteFooter';
import { fetchCategoryPosts } from '../../../lib/api/posts';
import { fetchArchiveFacets, fetchCategoryFacets, fetchSiteInfo } from '../../../lib/api/site';
import { defaultPublicSiteInfo } from '../../../lib/siteDefaults';
import { buildPublicSiteMetadata } from '../../../lib/siteMetadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return buildPublicSiteMetadata({ title: `分类：${slug}` });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [site, categories, archives, posts] = await Promise.all([
    fetchSiteInfo(),
    fetchCategoryFacets(),
    fetchArchiveFacets(),
    fetchCategoryPosts(slug),
  ]);

  const safeSite = site ?? defaultPublicSiteInfo;
  const safeCategories = categories ?? [];
  const safeArchives = archives ?? [];
  const safePosts = posts ?? [];

  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={safeSite.siteName} current="listing" customLinks={safeSite.customLinks} />
          <header className="hero">
            <h1>{safeSite.siteName}</h1>
            <p className="hero-description">{safeSite.siteDescription}</p>
          </header>
        </div>

        <main className="page-layout">
          <aside className="sidebar">
            <SidebarFacets title="分类" items={safeCategories} activeKey={slug} basePath="category" includeAllItem />
            <SidebarFacets title="年份归档" items={safeArchives} basePath="archive" />
          </aside>

          <section className="content-area">
            <div className="listing-header">分类：{slug}</div>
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
