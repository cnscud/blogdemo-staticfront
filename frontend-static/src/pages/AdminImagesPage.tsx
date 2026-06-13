import type { ChangeEvent } from 'react';
import { useEffect, useState } from 'react';
import { AdminLoadingShell, AdminShell } from '../components/AdminShell';
import { useAdminSession } from '../hooks/useAdminSession';
import { fetchAdminImages, type AdminImageItem, uploadAdminImage } from '../lib/api/adminImages';

export function AdminImagesPage() {
  const [images, setImages] = useState<AdminImageItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loadingImages, setLoadingImages] = useState(true);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const { ready } = useAdminSession();

  useEffect(() => {
    if (!ready) {
      return;
    }

    let active = true;
    setLoadingImages(true);
    fetchAdminImages()
      .then((items) => {
        if (!active) {
          return;
        }
        setImages(items);
        setNotice(null);
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setNotice({ tone: 'error', message: error instanceof Error ? error.message : '图片资源加载失败，请稍后重试。' });
      })
      .finally(() => {
        if (active) {
          setLoadingImages(false);
        }
      });

    return () => {
      active = false;
    };
  }, [ready]);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || uploading) {
      return;
    }
    setUploading(true);
    try {
      const created = await uploadAdminImage(file);
      setImages((current) => [created, ...current]);
      setNotice({ tone: 'success', message: '图片上传成功。' });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : '图片上传失败，请稍后重试。' });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleCopy(markdown: string) {
    try {
      await navigator.clipboard.writeText(markdown);
      setNotice({ tone: 'success', message: 'Markdown 片段已复制。' });
    } catch {
      setNotice({ tone: 'error', message: '复制 Markdown 片段失败，请手动复制。' });
    }
  }

  if (!ready || loadingImages) {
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

      {notice ? <div className={`admin-notice admin-notice-${notice.tone}`}>{notice.message}</div> : null}

      <section className="admin-image-grid">
        {images.map((image) => (
          <article key={image.name} className="admin-card admin-image-card">
            <img src={image.url} alt={image.name} className="admin-image-preview" />
            <strong>{image.name}</strong>
            <div className="admin-table-subtle">{Math.round(image.size / 1024)} KB</div>
            <input readOnly value={image.markdown} />
            <button type="button" className="admin-secondary-action" onClick={() => void handleCopy(image.markdown)}>复制 Markdown</button>
          </article>
        ))}
        {!images.length ? <p className="admin-loading-copy">当前还没有上传图片，可点击“上传图片”开始添加资源。</p> : null}
      </section>
    </AdminShell>
  );
}
