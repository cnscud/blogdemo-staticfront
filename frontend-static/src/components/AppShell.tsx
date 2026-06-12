import type { ReactNode } from 'react';

export function AppShell({ title, description, children }: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <main className="admin-shell">
      <header className="admin-shell-header">
        <div>
          <strong>frontend-static</strong>
          <span style={{ marginLeft: 12, color: '#64748b' }}>阶段 1 骨架</span>
        </div>
      </header>
      <section className="admin-shell-main" style={{ padding: '32px 24px' }}>
        <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 28 }}>{title}</h1>
          <p style={{ margin: 0, color: '#475569', lineHeight: 1.6 }}>{description}</p>
        </div>
        {children}
      </section>
    </main>
  );
}
