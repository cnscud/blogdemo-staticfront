"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export interface AdminNavItem {
  href: string;
  label: string;
}

export function AdminShell({
  nav,
  children,
}: {
  nav: AdminNavItem[];
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <main className="admin-shell">
      <header className="admin-shell-header">
        <Link href="/admin/posts" className="admin-shell-brand">博客管理后台</Link>
        <nav className="admin-header-actions" aria-label="后台导航">
          {nav.map((item) => {
            const active = pathname === item.href || (item.href !== '/admin/posts' && pathname.startsWith(`${item.href}/`));
            return (
              <Link key={item.href} href={item.href} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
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

export function AdminNoticeBanner({
  tone,
  message,
}: {
  tone: 'success' | 'error';
  message: string;
}) {
  return <div className={`admin-notice admin-notice-${tone}`}>{message}</div>;
}
