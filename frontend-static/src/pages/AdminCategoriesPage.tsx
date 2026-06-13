import { useEffect, useState } from 'react';
import { AdminLoadingShell, AdminShell } from '../components/AdminShell';
import { useAdminSession } from '../hooks/useAdminSession';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  type AdminCategoryItem,
  updateAdminCategory,
} from '../lib/api/adminCategories';

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategoryItem[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const { ready } = useAdminSession();

  useEffect(() => {
    if (!ready) {
      return;
    }

    let active = true;
    setLoadingCategories(true);
    fetchAdminCategories()
      .then((items) => {
        if (!active) {
          return;
        }
        setCategories(items);
        setNotice(null);
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setNotice({ tone: 'error', message: error instanceof Error ? error.message : '分类列表加载失败，请稍后重试。' });
      })
      .finally(() => {
        if (active) {
          setLoadingCategories(false);
        }
      });

    return () => {
      active = false;
    };
  }, [ready]);

  async function handleSave() {
    if (saving) {
      return;
    }

    const normalizedName = name.trim();
    const normalizedSlug = slug.trim().toLowerCase().replace(/\s+/g, '-');

    if (!normalizedName) {
      setNotice({ tone: 'error', message: '分类名称不能为空。' });
      return;
    }

    if (!normalizedSlug) {
      setNotice({ tone: 'error', message: '分类 slug 不能为空。' });
      return;
    }

    if (!/^[a-z0-9-]+$/.test(normalizedSlug)) {
      setNotice({ tone: 'error', message: '分类 slug 只能包含小写字母、数字和连字符。' });
      return;
    }

    setSaving(true);
    try {
      if (editingId === null) {
        const created = await createAdminCategory({ name: normalizedName, slug: normalizedSlug });
        setCategories((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name, 'zh-CN')));
        setNotice({ tone: 'success', message: '分类已创建。' });
      } else {
        const updated = await updateAdminCategory(editingId, { name: normalizedName, slug: normalizedSlug });
        setCategories((current) => current.map((item) => (item.id === editingId ? updated : item)).sort((a, b) => a.name.localeCompare(b.name, 'zh-CN')));
        setNotice({ tone: 'success', message: '分类已更新。' });
      }
      resetForm();
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : editingId === null ? '创建分类失败，请稍后重试。' : '更新分类失败，请稍后重试。' });
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(category: AdminCategoryItem) {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
  }

  async function handleDelete(id: number) {
    if (!window.confirm('删除分类后，相关文章的分类关联也会移除，确认继续吗？')) {
      return;
    }
    try {
      await deleteAdminCategory(id);
      setCategories((current) => current.filter((item) => item.id !== id));
      if (editingId === id) {
        resetForm();
      }
      setNotice({ tone: 'success', message: '分类已删除。' });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : '删除分类失败，请稍后重试。' });
    }
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setSlug('');
  }

  if (!ready || loadingCategories) {
    return <AdminLoadingShell />;
  }

  return (
    <AdminShell nav={[
      { href: '/admin/posts', label: '文章管理' },
      { href: '/admin/categories', label: '分类管理' },
      { href: '/admin/settings', label: '站点配置' },
      { href: '/admin/links', label: '自定义链接' },
      { href: '/admin/images', label: '图片资源' },
    ]}>
      <div className="admin-page-heading">
        <div>
          <h1>分类管理</h1>
          <p>统一管理文章分类，供文章编辑页录入时引用。</p>
        </div>
        <div className="admin-inline-actions">
          {editingId !== null ? <button type="button" className="admin-secondary-action" onClick={resetForm} disabled={saving}>取消编辑</button> : null}
          <button type="button" className="admin-primary-action-button" onClick={handleSave} disabled={saving}>{saving ? '保存中...' : editingId === null ? '创建分类' : '保存分类'}</button>
        </div>
      </div>

      {notice ? <div className={`admin-notice admin-notice-${notice.tone}`}>{notice.message}</div> : null}

      <section className="admin-card admin-form-grid">
        <div className="admin-form-field">
          <label>分类名称</label>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="例如：MySQL" />
        </div>
        <div className="admin-form-field">
          <label>分类 Slug</label>
          <input value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="例如：mysql" />
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>名称</th>
                <th>Slug</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.name}</td>
                  <td>{category.slug}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" onClick={() => handleEdit(category)} disabled={saving}>编辑</button>
                      <button type="button" onClick={() => handleDelete(category.id)} disabled={saving}>删除</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!categories.length ? (
                <tr>
                  <td colSpan={3}>
                    <p className="admin-loading-copy">当前还没有分类，请先创建分类。</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
