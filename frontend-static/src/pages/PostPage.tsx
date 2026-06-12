import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MarkdownProse } from '../components/MarkdownProse';
import { PublicNav } from '../components/PublicNav';
import { SiteFooter } from '../components/SiteFooter';
import { fetchPostDetail, isNotFoundError, type PublicPostDetail } from '../lib/api/posts';
import { fetchSiteInfo, type PublicSiteInfo } from '../lib/api/site';
import { defaultPublicSiteInfo } from '../lib/siteDefaults';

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
      <Link className="detail-nav-card" to={`/posts/${previousPost.slug}`}>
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
      <Link className="detail-nav-card" to={`/posts/${nextPost.slug}`}>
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

function renderUnavailableShell(site: PublicSiteInfo, message: string) {
  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={site.siteName} current="listing" customLinks={site.customLinks} />
          <header className="hero hero-detail-shell">
            <h1>文章内容暂时无法加载</h1>
            <p className="hero-description">{message}</p>
          </header>
        </div>

        <main className="page-layout page-layout-single page-layout-detail">
          <div className="detail-breadcrumb">
            <Link to="/">首页</Link>
            <span>/</span>
            <span>文章详情</span>
          </div>

          <article className="article-list-container article-detail-card">
            <h1 className="article-detail-title">文章内容暂时无法加载</h1>
            <p className="article-detail-summary">{message}</p>
          </article>
        </main>
      </div>

      <div className="public-page-footer">
        <SiteFooter totalVisitCount={site.totalVisitCount} filingText={site.filingText} filingUrl={site.filingUrl} />
      </div>
    </div>
  );
}

export function PostPage() {
  const { slug = '' } = useParams();
  const [site, setSite] = useState<PublicSiteInfo>(defaultPublicSiteInfo);
  const [detail, setDetail] = useState<PublicPostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchSiteInfo()
      .then((nextSite) => {
        if (active) {
          setSite(nextSite ?? defaultPublicSiteInfo);
        }
      })
      .catch(() => {
        if (active) {
          setSite(defaultPublicSiteInfo);
        }
      });

    fetchPostDetail(slug)
      .then((nextDetail) => {
        if (!active) {
          return;
        }
        setDetail(nextDetail);
        setNotFound(false);
        setError('');
      })
      .catch((nextError) => {
        if (!active) {
          return;
        }
        if (isNotFoundError(nextError)) {
          setDetail(null);
          setNotFound(true);
          setError('');
          return;
        }
        setDetail(null);
        setNotFound(false);
        setError(nextError instanceof Error ? nextError.message : '文章详情加载失败');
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

  if (loading) {
    return renderUnavailableShell(site, '文章内容加载中...');
  }

  if (notFound) {
    return renderUnavailableShell(site, '未找到对应文章，请返回首页继续浏览其他内容。');
  }

  if (!detail || error) {
    return renderUnavailableShell(site, error || '请稍后刷新重试，或先返回首页继续浏览其他内容。');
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
            <Link to="/">首页</Link>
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
