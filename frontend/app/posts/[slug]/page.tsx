import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MarkdownProse } from '../../../components/MarkdownProse';
import { PublicNav } from '../../../components/PublicNav';
import { SiteFooter } from '../../../components/SiteFooter';
import { fetchPostDetail } from '../../../lib/api/posts';
import { fetchSiteInfo, type PublicSiteInfo } from '../../../lib/api/site';
import { buildPublicSiteMetadata } from '../../../lib/siteMetadata';
import { defaultPublicSiteInfo } from '../../../lib/siteDefaults';

const fallbackSite: PublicSiteInfo = defaultPublicSiteInfo;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const detail = await fetchPostDetail(slug);
    return buildPublicSiteMetadata({
      title: detail.title,
      description: detail.description,
    });
  } catch {
    return buildPublicSiteMetadata({ title: '文章详情' });
  }
}

export const dynamic = 'force-dynamic';

function renderTags(tags: string[]) {
  if (!tags.length) {
    return null;
  }

  return (
    <div className="tag-row">
      {tags.map((tag) => (
        <span key={tag} className="tag">{tag}</span>
      ))}
    </div>
  );
}

function renderPreviousCard(previousPost: { slug: string; title: string } | null) {
  if (previousPost) {
    return (
      <Link className="detail-nav-card" href={`/posts/${previousPost.slug}`}>
        <small>上一篇</small>
        <strong>{previousPost.title}</strong>
      </Link>
    );
  }

  return (
    <div className="detail-nav-card detail-nav-card-empty">
      <small>上一篇</small>
      <strong>已经是第一篇</strong>
    </div>
  );
}

function renderNextCard(nextPost: { slug: string; title: string } | null) {
  if (nextPost) {
    return (
      <Link className="detail-nav-card" href={`/posts/${nextPost.slug}`}>
        <small>下一篇</small>
        <strong>{nextPost.title}</strong>
      </Link>
    );
  }

  return (
    <div className="detail-nav-card detail-nav-card-empty">
      <small>下一篇</small>
      <strong>已经是最后一篇</strong>
    </div>
  );
}

function renderUnavailableShell(site: PublicSiteInfo) {
  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={site.siteName} current="listing" customLinks={site.customLinks} />
          <header className="hero hero-detail-shell">
            <h1>文章内容暂时无法加载</h1>
            <p className="hero-description">请稍后刷新重试，或先返回首页继续浏览其他内容。</p>
          </header>
        </div>

        <main className="page-layout page-layout-single page-layout-detail">
          <div className="detail-breadcrumb">
            <Link href="/">首页</Link>
            <span>/</span>
            <span>文章详情</span>
          </div>

          <article className="article-list-container article-detail-card">
            <h1 className="article-detail-title">文章内容暂时无法加载</h1>
            <p className="article-detail-empty">请稍后刷新重试，或先返回首页继续浏览其他内容。</p>
          </article>
        </main>
      </div>

      <div className="public-page-footer">
        <SiteFooter totalVisitCount={site.totalVisitCount} filingText={site.filingText} filingUrl={site.filingUrl} />
      </div>
    </div>
  );
}

async function loadSite() {
  try {
    return await fetchSiteInfo();
  } catch {
    return fallbackSite;
  }
}

async function loadDetail(slug: string) {
  try {
    return await fetchPostDetail(slug);
  } catch (error) {
    if (error instanceof Error && error.name === 'ApiRequestError' && 'status' in error && Number((error as { status?: unknown }).status) === 404) {
      return null;
    }
    throw error;
  }
}

export default async function PostDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await loadSite();

  let detail;
  try {
    detail = await loadDetail(slug);
  } catch {
    return renderUnavailableShell(site);
  }

  if (!detail) {
    notFound();
  }

  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={site.siteName} current="listing" customLinks={site.customLinks} />
          <header className="hero hero-detail-shell">
            <h1>{detail.title}</h1>
            <p className="hero-description">{detail.description}</p>
          </header>
        </div>

        <main className="page-layout page-layout-single page-layout-detail">
          <div className="detail-breadcrumb">
            <Link href="/">首页</Link>
            <span>/</span>
            <span>{detail.title}</span>
          </div>

          <article className="article-list-container article-detail-card">
            <div className="article-meta article-detail-meta">
              <span>作者：{detail.author}</span>
              <span>{new Date(detail.publishedAt).toLocaleString('zh-CN')}</span>
              <span>阅读次数：{detail.viewCount > 0 ? detail.viewCount : '暂未接入'}</span>
              <span>分类：{detail.categories.length ? detail.categories.join(' / ') : '未分类'}</span>
            </div>

            {renderTags(detail.tags)}

            <section className="article-detail-content">
              <MarkdownProse markdown={detail.markdownContent} />
            </section>

            <div className="detail-nav-cards">
              {renderPreviousCard(detail.previousPost)}
              {renderNextCard(detail.nextPost)}
            </div>
          </article>
        </main>
      </div>

      <div className="public-page-footer">
        <SiteFooter totalVisitCount={site.totalVisitCount} filingText={site.filingText} filingUrl={site.filingUrl} />
      </div>
    </div>
  );
}
