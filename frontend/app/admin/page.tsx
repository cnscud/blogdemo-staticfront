"use client";

import { AdminShell } from './components';
import { useAdminSession } from './useAdminSession';
import { logout } from '../../lib/api/auth';

export default function AdminHomePage() {
  const { ready, user } = useAdminSession();

  async function handleLogout() {
    await logout();
    window.location.href = '/admin/login';
  }

  if (!ready) {
    return (
      <main className="admin-shell">
        <section className="admin-shell-main">
          <p style={{ fontSize: '16px', lineHeight: 1.5 }}>登录中...</p>
        </section>
      </main>
    );
  }

  return (
    <AdminShell nav={[{ href: '/admin/posts', label: '文章管理' }, { href: '/admin/categories', label: '分类管理' }, { href: '/admin/settings', label: '站点配置' }, { href: '/admin/links', label: '自定义链接' }, { href: '/admin/images', label: '图片资源' }]}>
      <div className="admin-page-heading">
        <div>
          <h1>后台</h1>
          <p>基础后台能力已就绪，可继续进入文章、站点配置、自定义链接与图片资源管理。</p>
        </div>
        <button type="button" className="admin-secondary-action" onClick={handleLogout}>退出登录</button>
      </div>

      <section className="admin-card admin-form-stack">
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 600, lineHeight: 1.2, margin: 0 }}>基础后台能力已就绪</h2>
          <p style={{ fontSize: '16px', lineHeight: 1.7, color: '#475569', margin: '16px 0 0' }}>
            当前以管理员 {user?.username ?? 'admin'} 登录，文章管理、站点配置、自定义链接与图片资源能力均可直接使用。
          </p>
        </div>
      </section>
    </AdminShell>
  );
}
