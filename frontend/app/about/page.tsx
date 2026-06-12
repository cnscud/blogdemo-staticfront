import { MarkdownProse } from '../../components/MarkdownProse';
import { PublicNav } from '../../components/PublicNav';
import { SiteFooter } from '../../components/SiteFooter';
import { fetchAboutContent, fetchSiteInfo } from '../../lib/api/site';
import { defaultPublicSiteInfo } from '../../lib/siteDefaults';
import { buildPublicSiteMetadata } from '../../lib/siteMetadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return buildPublicSiteMetadata({ title: '关于' });
}

export default async function AboutPage() {
  const [site, aboutResponse] = await Promise.all([
    fetchSiteInfo(),
    fetchAboutContent(),
  ]);

  const safeSite = site ?? defaultPublicSiteInfo;
  const aboutTitle = safeSite.about?.title ?? '关于网站';
  const aboutSummary = safeSite.about?.summary ?? safeSite.siteDescription;
  const aboutContent = aboutResponse?.content?.trim() ?? '';

  return (
    <div className="public-page">
      <div className="public-page-main">
        <div className="hero-nav-wrap">
          <PublicNav siteName={safeSite.siteName} current="about" customLinks={safeSite.customLinks} />
          <header className="hero">
            <h1>{aboutTitle}</h1>
            <p className="hero-description">{aboutSummary}</p>
          </header>
        </div>

        <main className="page-layout page-layout-single">
          <section className="article-list-container about-placeholder">
            <h2>{aboutTitle}</h2>
            {aboutContent ? (
              <MarkdownProse markdown={aboutContent} />
            ) : (
              <p>当前尚未配置关于页面内容。</p>
            )}
          </section>
        </main>
      </div>

      <div className="public-page-footer">
        <SiteFooter totalVisitCount={safeSite.totalVisitCount} filingText={safeSite.filingText} filingUrl={safeSite.filingUrl} />
      </div>
    </div>
  );
}
