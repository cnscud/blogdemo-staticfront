import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

export interface AdminNavItem {
  href: string;
  label: string;
}

export function AdminShell({ nav, children }: { nav: AdminNavItem[]; children: ReactNode }) {
  const location = useLocation();

  return (
    <main className="admin-shell">
      <header className="admin-shell-header">
        <Link to="/admin/posts" className="admin-shell-brand">博客管理后台</Link>
        <nav className="admin-header-actions" aria-label="后台导航">
          {nav.map((item) => {
            const active = location.pathname === item.href || (item.href !== '/admin/posts' && location.pathname.startsWith(`${item.href}/`));
            return (
              <Link key={item.href} to={item.href} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <section className="admin-shell-main admin-page-stack">{children}</section>
    </main>
  );
}

export function AdminLoadingShell() {
  return (
    <main className="admin-shell">
      <section className="admin-shell-main">
        <p className="admin-loading-copy">加载中...</p>
      </section>
    </main>
  );
}
