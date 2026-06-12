import { useEffect, useState } from 'react';
import { MarkdownProse } from '../components/MarkdownProse';
import { PublicNav } from '../components/PublicNav';
import { SiteFooter } from '../components/SiteFooter';
import { fetchAboutContent, fetchSiteInfo, type PublicSiteInfo } from '../lib/api/site';
import { defaultPublicSiteInfo } from '../lib/siteDefaults';

export function AboutPage() {
  const [site, setSite] = useState<PublicSiteInfo>(defaultPublicSiteInfo);
  const [aboutContent, setAboutContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([fetchSiteInfo(), fetchAboutContent()])
      .then(([nextSite, aboutResponse]) => {
        if (!active) {
          return;
        }
        setSite(nextSite ?? defaultPublicSiteInfo);
        setAboutContent(aboutResponse?.content?.trim() ?? '');
        setError('');
      })
      .catch((nextError) => {
        if (!active) {
          return;
        }
        setSite(defaultPublicSiteInfo);
        setAboutContent('');
        setError(nextError instanceof Error ? nextError.message : '关于页面加载失败');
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

  const aboutTitle = site.about?.title ?? '关于网站';
  const aboutSummary = site.about?.summary ?? site.siteDescription;

  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={site.siteName} current="about" customLinks={site.customLinks} />
          <header className="hero">
            <h1>{aboutTitle}</h1>
            <p className="hero-description">{aboutSummary}</p>
          </header>
        </div>

        <main className="page-layout page-layout-single">
          <section className="article-list-container about-placeholder">
            <h2>{aboutTitle}</h2>
            {loading ? (
              <p>关于页面加载中...</p>
            ) : error ? (
              <p>{error}</p>
            ) : aboutContent ? (
              <MarkdownProse markdown={aboutContent} />
            ) : (
              <p>当前尚未配置关于页面内容。</p>
            )}
          </section>
        </main>
      </div>

      <div className="public-page-footer">
        <SiteFooter totalVisitCount={site.totalVisitCount} filingText={site.filingText} filingUrl={site.filingUrl} />
      </div>
    </div>
  );
}
