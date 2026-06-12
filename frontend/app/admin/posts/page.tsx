"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminLoadingShell, AdminShell } from '../components';
import { useAdminSession } from '../useAdminSession';
import { deleteAdminPost, fetchAdminPosts, type AdminPostListItem } from '../../../lib/api/adminPosts';

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<AdminPostListItem[]>([]);
  const { ready } = useAdminSession();

  useEffect(() => {
    if (!ready) {
      return;
    }
    fetchAdminPosts().then(setPosts);
  }, [ready]);

  async function handleDelete(id: number) {
    if (!window.confirm('删除后不可恢复，确认继续吗？')) {
      return;
    }
    await deleteAdminPost(id);
    setPosts((current) => current.filter((post) => post.id !== id));
  }

  if (!ready) {
    return <AdminLoadingShell />;
  }

  return (
    <AdminShell nav={[{ href: '/admin/posts', label: '文章管理' }, { href: '/admin/categories', label: '分类管理' }, { href: '/admin/settings', label: '站点配置' }, { href: '/admin/links', label: '自定义链接' }, { href: '/admin/images', label: '图片资源' }]}>
      <div className="admin-page-heading">
        <div>
          <h1>文章管理</h1>
          <p>管理文章列表、状态和进入编辑页。</p>
        </div>
        <Link className="admin-primary-action" href="/admin/posts/new">新建文章</Link>
      </div>

      <section className="admin-card">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>标题</th>
                <th>状态</th>
                <th>分类</th>
                <th>更新时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <strong>{post.title}</strong>
                    <div className="admin-table-subtle">{post.slug ?? '未设置 slug'}</div>
                  </td>
                  <td><span className={`admin-status-pill ${post.status}`}>{post.status === 'published' ? '已发布' : '草稿'}</span></td>
                  <td>{post.categories.length ? post.categories.join(' / ') : '未分类'}</td>
                  <td>{new Date(post.updatedAt).toLocaleString('zh-CN')}</td>
                  <td>
                    <div className="admin-row-actions">
                      <Link href={`/admin/posts/${post.id}`}>编辑</Link>
                      <button type="button" onClick={() => handleDelete(post.id)}>删除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
