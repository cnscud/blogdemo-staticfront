interface SiteFooterProps {
  totalVisitCount: number;
  filingText: string;
  filingUrl?: string | null;
}

export function SiteFooter({ totalVisitCount, filingText, filingUrl }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>© 2026 飞云风之谷 · All rights reserved.</div>
        <div>总访问次数：{totalVisitCount}</div>
        <div>{filingUrl ? <a href={filingUrl} target="_blank" rel="noopener noreferrer">{filingText}</a> : filingText}</div>
      </div>
    </footer>
  );
}
