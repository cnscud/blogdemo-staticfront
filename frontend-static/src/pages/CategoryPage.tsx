import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArticleList } from '../components/ArticleList';
import { Pagination } from '../components/Pagination';
import { PublicNav } from '../components/PublicNav';
import { SidebarFacets } from '../components/SidebarFacets';
import { SiteFooter } from '../components/SiteFooter';
import { fetchCategoryPosts, type PublicPostListItem } from '../lib/api/posts';
import { fetchArchiveFacets, fetchCategoryFacets, fetchSiteInfo, type PublicFacetItem, type PublicSiteInfo } from '../lib/api/site';
import { defaultPublicSiteInfo } from '../lib/siteDefaults';

export function CategoryPage() {
  const { slug = '' } = useParams();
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
      fetchCategoryPosts(slug),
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
        setError(nextError instanceof Error ? nextError.message : '分类页面加载失败');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={site.siteName} current="listing" customLinks={site.customLinks} />
          <header className="hero">
            <h1>{site.siteName}</h1>
            <p className="hero-description">{site.siteDescription}</p>
          </header>
        </div>

        <main className="page-layout">
          <aside className="sidebar">
            <SidebarFacets title="分类" items={categories} activeKey={slug} basePath="category" includeAllItem />
            <SidebarFacets title="年份归档" items={archives} basePath="archive" />
          </aside>

          <section className="content-area">
            <div className="listing-header">分类：{slug}</div>
            <div className="article-list-container">
              {loading ? <p>分类页面加载中...</p> : error ? <p>{error}</p> : <ArticleList posts={posts} />}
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
