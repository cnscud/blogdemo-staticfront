import Link from 'next/link';
import { PublicNavLink } from '../lib/api/site';

interface PublicNavProps {
  siteName: string;
  current: 'home' | 'about' | 'listing';
  customLinks: PublicNavLink[];
}

export function PublicNav({ siteName, current, customLinks }: PublicNavProps) {
  return (
    <nav className="public-nav">
      <Link href="/" className="public-brand">{siteName}</Link>
      <div className="public-nav-links">
        <Link className={current === 'home' ? 'public-nav-link active' : 'public-nav-link'} href="/">首页</Link>
        <Link className={current === 'about' ? 'public-nav-link active' : 'public-nav-link'} href="/about">关于网站</Link>
        {customLinks.map((link) => (
          <a
            key={`${link.sortOrder}-${link.label}`}
            className="public-nav-link external"
            href={link.url}
            target={link.openInNewTab ? '_blank' : '_self'}
            rel={link.openInNewTab ? 'noreferrer' : undefined}
          >
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
