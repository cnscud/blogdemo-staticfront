"use client";

import { useEffect, useRef, useState } from 'react';
import { AdminLoadingShell, AdminNoticeBanner, AdminShell } from '../components';
import { useAdminNotice } from '../useAdminNotice';
import { useAdminSession } from '../useAdminSession';
import { fetchAdminLinks, type AdminLinkItem, updateAdminLinks } from '../../../lib/api/adminLinks';

type EditableAdminLinkItem = AdminLinkItem & { localId: number };

export default function AdminLinksPage() {
  const [links, setLinks] = useState<EditableAdminLinkItem[]>([]);
  const [saving, setSaving] = useState(false);
  const nextLocalIdRef = useRef(1);
  const { notice, showError, showSuccess } = useAdminNotice();
  const { ready } = useAdminSession();

  useEffect(() => {
    if (!ready) {
      return;
    }
    fetchAdminLinks().then((items) => {
      setLinks(items.map((item) => ({ ...item, localId: nextLocalIdRef.current++ })));
    });
  }, [ready]);

  function addRow() {
    setLinks((current) => [
      ...current,
      { localId: nextLocalIdRef.current++, label: '', url: '', sortOrder: current.length + 1, openInNewTab: true },
    ]);
  }

  function updateRow(index: number, patch: Partial<AdminLinkItem>) {
    setLinks((current) => current.map((item, idx) => idx === index ? { ...item, ...patch } : item));
  }

  function removeRow(index: number) {
    setLinks((current) => current.filter((_, idx) => idx !== index));
  }

  async function handleSave() {
    if (saving) {
      return;
    }

    const normalizedLinks = links.map((link) => ({
      ...link,
      label: link.label.trim(),
      url: link.url.trim(),
    }));

    if (normalizedLinks.some((link) => !link.label)) {
      showError('链接名称不能为空。');
      return;
    }

    if (normalizedLinks.some((link) => !link.url)) {
      showError('链接 URL 不能为空。');
      return;
    }

    if (normalizedLinks.some((link) => !isValidLinkUrl(link.url))) {
      showError('链接 URL 需为站内路径或以 http://、https:// 开头。');
      return;
    }

    if (hasDuplicate(normalizedLinks.map((link) => link.label.toLowerCase()))) {
      showError('链接名称不能重复。');
      return;
    }

    if (hasDuplicate(normalizedLinks.map((link) => link.url.toLowerCase()))) {
      showError('链接 URL 不能重复。');
      return;
    }

    setSaving(true);
    try {
      const saved = await updateAdminLinks(normalizedLinks.map(({ localId, ...link }) => link));
      setLinks(saved.map((item) => ({ ...item, localId: nextLocalIdRef.current++ })));
      showSuccess('自定义链接已保存。');
    } catch {
      showError('保存自定义链接失败，请稍后重试。');
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return <AdminLoadingShell />;
  }

  return (
    <AdminShell nav={[{ href: '/admin/posts', label: '文章管理' }, { href: '/admin/categories', label: '分类管理' }, { href: '/admin/settings', label: '站点配置' }, { href: '/admin/links', label: '自定义链接' }, { href: '/admin/images', label: '图片资源' }]}>
      <div className="admin-page-heading">
        <div>
          <h1>自定义链接</h1>
          <p>单独管理前台导航中的自定义链接。</p>
        </div>
        <div className="admin-inline-actions">
          <button type="button" className="admin-secondary-action" onClick={addRow} disabled={saving}>新增一条</button>
          <button type="button" className="admin-primary-action-button" onClick={handleSave} disabled={saving}>{saving ? '保存中...' : '保存链接'}</button>
        </div>
      </div>

      {notice ? <AdminNoticeBanner tone={notice.tone} message={notice.message} /> : null}

      <section className="admin-card admin-form-stack">
        {links.map((link, index) => (
          <div key={link.localId} className="admin-link-row">
            <div className="admin-form-grid admin-link-grid">
              <div className="admin-form-field"><label>名称</label><input value={link.label} onChange={(event) => updateRow(index, { label: event.target.value })} /></div>
              <div className="admin-form-field"><label>URL</label><input value={link.url} onChange={(event) => updateRow(index, { url: event.target.value })} /></div>
              <div className="admin-form-field"><label>排序</label><input type="number" value={link.sortOrder} onChange={(event) => updateRow(index, { sortOrder: Number(event.target.value) || 0 })} /></div>
            </div>
            <div className="admin-inline-actions">
              <label className="admin-checkbox-row"><input type="checkbox" checked={link.openInNewTab} onChange={(event) => updateRow(index, { openInNewTab: event.target.checked })} />新窗口打开</label>
              <button type="button" className="admin-danger-link" onClick={() => removeRow(index)}>删除</button>
            </div>
          </div>
        ))}
      </section>
    </AdminShell>
  );
}

function isValidLinkUrl(value: string) {
  return value.startsWith('/') || /^https?:\/\//.test(value);
}

function hasDuplicate(values: string[]) {
  return new Set(values).size !== values.length;
}
