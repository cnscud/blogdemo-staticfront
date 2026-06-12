import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminLoadingShell, AdminShell } from '../components/AdminShell';
import { deleteAdminPost, fetchAdminPosts, type AdminPostListItem } from '../lib/api/adminPosts';
import { logout } from '../lib/api/auth';
import { useAdminSession } from '../hooks/useAdminSession';

export function AdminPostsPage() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<AdminPostListItem[]>([]);
  const [error, setError] = useState('');
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { ready } = useAdminSession();

  useEffect(() => {
    if (!ready) {
      return;
    }

    let active = true;
    setLoadingPosts(true);
    fetchAdminPosts()
      .then((nextPosts) => {
        if (!active) {
          return;
        }
        setPosts(nextPosts);
        setError('');
      })
      .catch((nextError) => {
        if (!active) {
          return;
        }
        setError(nextError instanceof Error ? nextError.message : '文章列表加载失败');
        setPosts([]);
      })
      .finally(() => {
        if (active) {
          setLoadingPosts(false);
        }
      });

    return () => {
      active = false;
    };
  }, [ready]);

  async function handleDelete(id: number) {
    if (!window.confirm('删除后不可恢复，确认继续吗？')) {
      return;
    }

    setDeletingId(id);
    try {
      await deleteAdminPost(id);
      setPosts((current) => current.filter((post) => post.id !== id));
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : '删除文章失败');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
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
        <div className="admin-inline-actions">
          <Link className="admin-primary-action" to="/admin/posts/new">新建文章</Link>
          <button type="button" className="admin-secondary-action" onClick={handleLogout}>退出登录</button>
        </div>
      </div>

      {error ? <div className="admin-notice admin-notice-error">{error}</div> : null}

      <section className="admin-card">
        {loadingPosts ? (
          <p className="admin-loading-copy">文章列表加载中...</p>
        ) : (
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
                        <Link to={`/admin/posts/${post.id}`}>编辑</Link>
                        <button type="button" onClick={() => handleDelete(post.id)} disabled={deletingId === post.id}>
                          {deletingId === post.id ? '删除中...' : '删除'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!posts.length ? (
                  <tr>
                    <td colSpan={5}>
                      <p className="admin-loading-copy">当前还没有文章，请先新建内容。</p>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
