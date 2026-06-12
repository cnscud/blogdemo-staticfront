import { useEffect, useState } from 'react';
import { AdminLoadingShell, AdminShell } from '../components/AdminShell';
import { fetchAdminSiteConfig, type AdminSiteConfigCommand, updateAdminSiteConfig } from '../lib/api/adminSiteConfig';
import { useAdminSession } from '../hooks/useAdminSession';

export function AdminSettingsPage() {
  const [form, setForm] = useState<AdminSiteConfigCommand>({
    siteName: '',
    siteDescription: '',
    aboutPostId: null,
    filingText: '',
    filingUrl: '',
  });
  const [aboutOptions, setAboutOptions] = useState<{ id: number; title: string; status: 'draft' | 'published' }[]>([]);
  const [aboutReferenceInvalid, setAboutReferenceInvalid] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const { ready } = useAdminSession();

  useEffect(() => {
    if (!ready) {
      return;
    }

    let active = true;
    setLoadingConfig(true);
    fetchAdminSiteConfig()
      .then((config) => {
        if (!active) {
          return;
        }
        setForm({
          siteName: config.siteName,
          siteDescription: config.siteDescription ?? '',
          aboutPostId: config.aboutPostId,
          filingText: config.filingText ?? '',
          filingUrl: config.filingUrl ?? '',
        });
        setAboutOptions(config.aboutOptions);
        setAboutReferenceInvalid(config.aboutReferenceInvalid);
        setNotice(null);
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setNotice({ tone: 'error', message: error instanceof Error ? error.message : '站点配置加载失败，请稍后重试。' });
      })
      .finally(() => {
        if (active) {
          setLoadingConfig(false);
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
    if (!form.siteName.trim()) {
      setNotice({ tone: 'error', message: '站点名称不能为空。' });
      return;
    }
    setSaving(true);
    try {
      const config = await updateAdminSiteConfig({
        ...form,
        siteName: form.siteName.trim(),
        siteDescription: form.siteDescription?.trim() ?? '',
        filingText: form.filingText?.trim() ?? '',
        filingUrl: form.filingUrl?.trim() ?? '',
      });
      setAboutOptions(config.aboutOptions);
      setAboutReferenceInvalid(config.aboutReferenceInvalid);
      setNotice({ tone: 'success', message: '站点配置已保存。' });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : '保存站点配置失败，请稍后重试。' });
    } finally {
      setSaving(false);
    }
  }

  if (!ready || loadingConfig) {
    return <AdminLoadingShell />;
  }

  return (
    <AdminShell nav={[{ href: '/admin/posts', label: '文章管理' }, { href: '/admin/categories', label: '分类管理' }, { href: '/admin/settings', label: '站点配置' }, { href: '/admin/links', label: '自定义链接' }, { href: '/admin/images', label: '图片资源' }]}>
      <div className="admin-page-heading">
        <div>
          <h1>站点配置</h1>
          <p>管理站点名称、描述、About 文章与备案文案。</p>
        </div>
        <button className="admin-primary-action-button" type="button" onClick={handleSave} disabled={saving}>{saving ? '保存中...' : '保存配置'}</button>
      </div>

      {notice ? <div className={`admin-notice admin-notice-${notice.tone}`}>{notice.message}</div> : null}

      <section className="admin-card admin-form-stack">
        <div className="admin-form-field">
          <label>站点名称</label>
          <input value={form.siteName} onChange={(event) => setForm({ ...form, siteName: event.target.value })} />
        </div>
        <div className="admin-form-field">
          <label>站点描述</label>
          <textarea rows={3} value={form.siteDescription ?? ''} onChange={(event) => setForm({ ...form, siteDescription: event.target.value })} />
        </div>
        <div className="admin-form-field">
          <label>About 文章</label>
          <select value={form.aboutPostId ?? ''} onChange={(event) => setForm({ ...form, aboutPostId: event.target.value ? Number(event.target.value) : null })}>
            <option value="">未选择</option>
            {aboutOptions.map((option) => (
              <option key={option.id} value={option.id}>{option.title}（{option.status}）</option>
            ))}
          </select>
          {aboutReferenceInvalid ? <div className="admin-helper-box">当前 About 引用已失效，前台 `/about` 会显示为空态。</div> : null}
        </div>
        <div className="admin-form-field">
          <label>备案文案</label>
          <input value={form.filingText ?? ''} onChange={(event) => setForm({ ...form, filingText: event.target.value })} />
        </div>
        <div className="admin-form-field">
          <label>备案链接</label>
          <input value={form.filingUrl ?? ''} onChange={(event) => setForm({ ...form, filingUrl: event.target.value })} placeholder="例如：https://beian.miit.gov.cn/" />
        </div>
      </section>
    </AdminShell>
  );
}
