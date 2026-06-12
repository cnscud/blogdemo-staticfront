"use client";

import { useEffect, useState } from 'react';
import { AdminLoadingShell, AdminNoticeBanner, AdminShell } from '../components';
import { useAdminNotice } from '../useAdminNotice';
import { useAdminSession } from '../useAdminSession';
import { fetchAdminImages, type AdminImageItem, uploadAdminImage } from '../../../lib/api/adminImages';

export default function AdminImagesPage() {
  const [images, setImages] = useState<AdminImageItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const { notice, showError, showSuccess } = useAdminNotice();
  const { ready } = useAdminSession();

  useEffect(() => {
    if (!ready) {
      return;
    }
    fetchAdminImages().then(setImages);
  }, [ready]);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || uploading) {
      return;
    }
    setUploading(true);
    try {
      const created = await uploadAdminImage(file);
      setImages((current) => [created, ...current]);
      showSuccess('图片上传成功。');
    } catch {
      showError('图片上传失败，请稍后重试。');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleCopy(markdown: string) {
    try {
      await navigator.clipboard.writeText(markdown);
      showSuccess('Markdown 片段已复制。');
    } catch {
      showError('复制 Markdown 片段失败，请手动复制。');
    }
  }

  function handleCopyClick(markdown: string) {
    void handleCopy(markdown);
  }

  if (!ready) {
    return <AdminLoadingShell />;
  }

  return (
    <AdminShell nav={[{ href: '/admin/posts', label: '文章管理' }, { href: '/admin/categories', label: '分类管理' }, { href: '/admin/settings', label: '站点配置' }, { href: '/admin/links', label: '自定义链接' }, { href: '/admin/images', label: '图片资源' }]}>
      <div className="admin-page-heading">
        <div>
          <h1>图片资源</h1>
          <p>上传图片，并复制 Markdown 片段用于正文插入。</p>
        </div>
        <label className={`admin-primary-action-button admin-upload-button${uploading ? ' is-disabled' : ''}`} aria-disabled={uploading}>
          {uploading ? '上传中...' : '上传图片'}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleUpload} disabled={uploading} hidden />
        </label>
      </div>

      {notice ? <AdminNoticeBanner tone={notice.tone} message={notice.message} /> : null}

      <section className="admin-image-grid">
        {images.map((image) => (
          <article key={image.name} className="admin-card admin-image-card">
            <img src={image.url} alt={image.name} className="admin-image-preview" />
            <strong>{image.name}</strong>
            <div className="admin-table-subtle">{Math.round(image.size / 1024)} KB</div>
            <input readOnly value={image.markdown} />
            <button type="button" className="admin-secondary-action" onClick={() => handleCopyClick(image.markdown)}>复制 Markdown</button>
          </article>
        ))}
      </section>
    </AdminShell>
  );
}
