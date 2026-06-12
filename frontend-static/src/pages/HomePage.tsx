import { useEffect, useState } from 'react';
import { ArticleList } from '../components/ArticleList';
import { Pagination } from '../components/Pagination';
import { PublicNav } from '../components/PublicNav';
import { SidebarFacets } from '../components/SidebarFacets';
import { SiteFooter } from '../components/SiteFooter';
import { fetchHomePosts, type PublicPostListItem } from '../lib/api/posts';
import { fetchArchiveFacets, fetchCategoryFacets, fetchSiteInfo, type PublicFacetItem, type PublicSiteInfo } from '../lib/api/site';
import { defaultPublicSiteInfo } from '../lib/siteDefaults';

export function HomePage() {
  const [site, setSite] = useState<PublicSiteInfo>(defaultPublicSiteInfo);
  const [categories, setCategories] = useState<PublicFacetItem[]>([]);
  const [archives, setArchives] = useState<PublicFacetItem[]>([]);
  const [posts, setPosts] = useState<PublicPostListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchSiteInfo(),
      fetchCategoryFacets(),
      fetchArchiveFacets(),
      fetchHomePosts(),
    ])
      .then(([nextSite, nextCategories, nextArchives, nextPosts]) => {
        if (!active) {
          return;
        }
        setSite(nextSite ?? defaultPublicSiteInfo);
        setCategories(nextCategories ?? []);
        setArchives(nextArchives ?? []);
        setPosts(nextPosts ?? []);
        setError('');
      })
      .catch((nextError) => {
        if (!active) {
          return;
        }
        setSite(defaultPublicSiteInfo);
        setCategories([]);
        setArchives([]);
        setPosts([]);
        setError(nextError instanceof Error ? nextError.message : '首页数据加载失败');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={site.siteName} current="home" customLinks={site.customLinks} />
          <header className="hero">
            <h1>{site.siteName}</h1>
            <p className="hero-description">{site.siteDescription}</p>
          </header>
        </div>

        <main className="page-layout">
          <aside className="sidebar">
            <SidebarFacets title="分类" items={categories} basePath="category" includeAllItem />
            <SidebarFacets title="年份归档" items={archives} basePath="archive" />
          </aside>

          <section className="content-area">
            <div className="article-list-container">
              {loading ? <p>首页内容加载中...</p> : error ? <p>{error}</p> : <ArticleList posts={posts} />}
            </div>
            <Pagination page={1} hasPrevious={false} hasNext={posts.length >= 15} />
          </section>
        </main>
      </div>

      <div className="public-page-footer">
        <SiteFooter totalVisitCount={site.totalVisitCount} filingText={site.filingText} filingUrl={site.filingUrl} />
      </div>
    </div>
  );
}
