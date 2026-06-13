import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdminLoadingShell, AdminShell } from '../components/AdminShell';
import { CherryMarkdownEditor, type CherryMarkdownEditorHandle } from '../components/CherryMarkdownEditor';
import { useAdminSession } from '../hooks/useAdminSession';
import { createAdminPost, fetchAdminPost, type AdminPostCommand, updateAdminPost } from '../lib/api/adminPosts';

const emptyForm: AdminPostCommand = {
  slug: '',
  title: '',
  description: '',
  author: 'admin',
  status: 'draft',
  categories: [],
  tags: [],
  markdownContent: '',
};

export function AdminPostEditorPage({ mode }: { mode: 'create' | 'edit' }) {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<AdminPostCommand>(emptyForm);
  const [submitting, setSubmitting] = useState<null | 'draft' | 'published'>(null);
  const [loadingPost, setLoadingPost] = useState(mode === 'edit');
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const markdownEditorRef = useRef<CherryMarkdownEditorHandle | null>(null);
  const { ready } = useAdminSession();
  const title = useMemo(() => (mode === 'create' ? '新建文章' : '编辑文章'), [mode]);

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (mode !== 'edit' || !params?.id) {
      setLoadingPost(false);
      setLoadFailed(false);
      return;
    }

    let cancelled = false;
    setLoadingPost(true);
    setLoadFailed(false);

    fetchAdminPost(params.id)
      .then((post) => {
        if (cancelled) {
          return;
        }
        setForm({
          slug: post.slug,
          title: post.title,
          description: post.description,
          author: post.author,
          status: post.status,
          categories: post.categories,
          tags: post.tags,
          markdownContent: post.markdownContent,
        });
        setLoadingPost(false);
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        setLoadFailed(true);
        setLoadingPost(false);
        setNotice({ tone: 'error', message: error instanceof Error ? error.message : '文章加载失败，请刷新后重试。' });
      });

    return () => {
      cancelled = true;
    };
  }, [mode, params?.id, ready]);

  async function submit(status: 'draft' | 'published') {
    if (submitting || (mode === 'edit' && (loadingPost || loadFailed))) {
      return;
    }

    const normalizedTitle = form.title.trim();
    const normalizedSlug = form.slug?.trim() ?? '';
    const normalizedDescription = form.description?.trim() ?? '';
    const normalizedAuthor = form.author.trim();
    const currentMarkdown = markdownEditorRef.current?.getMarkdown();
    const effectiveMarkdown = currentMarkdown ?? form.markdownContent;

    if (!normalizedTitle) {
      setNotice({ tone: 'error', message: '文章标题不能为空。' });
      return;
    }

    if (!normalizedAuthor) {
      setNotice({ tone: 'error', message: '作者不能为空。' });
      return;
    }

    if (!effectiveMarkdown.trim()) {
      setNotice({ tone: 'error', message: 'Markdown 正文不能为空。' });
      return;
    }

    if (normalizedSlug && !isValidSlug(normalizedSlug)) {
      setNotice({ tone: 'error', message: 'Slug 只能包含小写字母、数字和连字符。' });
      return;
    }

    const payload = {
      ...form,
      title: normalizedTitle,
      slug: normalizedSlug || null,
      description: normalizedDescription || null,
      author: normalizedAuthor,
      markdownContent: effectiveMarkdown,
      status,
    };

    setSubmitting(status);
    try {
      if (mode === 'create') {
        await createAdminPost(payload);
        setNotice({ tone: 'success', message: status === 'published' ? '文章已发布。' : '文章已转为草稿。' });
      } else if (params?.id) {
        await updateAdminPost(params.id, payload);
        setNotice({ tone: 'success', message: status === 'published' ? '文章已更新并发布。' : '文章已转为草稿。' });
      }
      navigate('/admin/posts', { replace: true });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : status === 'published' ? '发布文章失败，请稍后重试。' : '转为草稿失败，请稍后重试。' });
      setSubmitting(null);
    }
  }

  function handleSlugChange(value: string) {
    setForm((current) => ({
      ...current,
      slug: value.toLowerCase().replace(/\s+/g, '-'),
    }));
  }

  function handleTitleChange(value: string) {
    setForm((current) => ({ ...current, title: value }));
  }

  function handleDescriptionChange(value: string) {
    setForm((current) => ({ ...current, description: value }));
  }

  function handleAuthorChange(value: string) {
    setForm((current) => ({ ...current, author: value }));
  }

  function handleCategoriesChange(value: string) {
    setForm((current) => ({ ...current, categories: splitList(value) }));
  }

  function handleTagsChange(value: string) {
    setForm((current) => ({ ...current, tags: splitList(value) }));
  }

  function handleMarkdownChange(value: string) {
    setForm((current) => (current.markdownContent === value ? current : { ...current, markdownContent: value }));
  }

  if (!ready || (mode === 'edit' && loadingPost)) {
    return <AdminLoadingShell />;
  }

  const submitDisabled = submitting !== null || (mode === 'edit' && loadFailed);

  return (
    <AdminShell nav={[{ href: '/admin/posts', label: '文章管理' }, { href: '/admin/categories', label: '分类管理' }, { href: '/admin/settings', label: '站点配置' }, { href: '/admin/links', label: '自定义链接' }, { href: '/admin/images', label: '图片资源' }]}>
      <div className="admin-page-heading">
        <div>
          <h1>{title}</h1>
          <p>在这里编辑 Markdown 正文，并决定保存草稿还是发布。</p>
        </div>
        <div className="admin-inline-actions">
          <button type="button" className="admin-secondary-action" onClick={() => void submit('draft')} disabled={submitDisabled}>{submitting === 'draft' ? '处理中...' : '转为草稿'}</button>
          <button type="button" className="admin-primary-action-button" onClick={() => void submit('published')} disabled={submitDisabled}>{submitting === 'published' ? '发布中...' : '发布文章'}</button>
        </div>
      </div>

      {notice ? <div className={`admin-notice admin-notice-${notice.tone}`}>{notice.message}</div> : null}

      <section className="admin-card admin-form-stack admin-editor-main">
        <div className="admin-form-field">
          <label>标题</label>
          <input value={form.title} onChange={(event) => handleTitleChange(event.target.value)} placeholder="请输入文章标题" />
        </div>
        <div className="admin-form-field">
          <label>描述</label>
          <textarea rows={3} value={form.description ?? ''} onChange={(event) => handleDescriptionChange(event.target.value)} placeholder="请输入摘要，前台列表会优先展示这里的内容" />
        </div>
        <div className="admin-form-grid">
          <div className="admin-form-field">
            <label>Slug</label>
            <input value={form.slug ?? ''} onChange={(event) => handleSlugChange(event.target.value)} placeholder="例如：mysql-index-notes" />
            <div className="admin-table-subtle">仅允许小写字母、数字和连字符，留空时由后端处理。</div>
          </div>
          <div className="admin-form-field">
            <label>作者</label>
            <input value={form.author} onChange={(event) => handleAuthorChange(event.target.value)} placeholder="请输入作者名" />
            <div className="admin-table-subtle">用于前台详情页和文章元信息展示。</div>
          </div>
        </div>
        <div className="admin-form-grid">
          <div className="admin-form-field">
            <label>分类（逗号分隔）</label>
            <input value={form.categories.join(', ')} onChange={(event) => handleCategoriesChange(event.target.value)} placeholder="例如：MySQL, Spring Boot" />
          </div>
          <div className="admin-form-field">
            <label>标签（逗号分隔）</label>
            <input value={form.tags.join(', ')} onChange={(event) => handleTagsChange(event.target.value)} placeholder="例如：索引, 调优" />
          </div>
        </div>
        <div className="admin-helper-box">
          图片可通过 <Link to="/admin/images">图片资源页</Link> 上传并复制 Markdown 片段，再粘贴到正文中。
        </div>
        <div className="admin-form-field">
          <label>Markdown 正文</label>
          <CherryMarkdownEditor ref={markdownEditorRef} value={form.markdownContent} onChange={handleMarkdownChange} />
        </div>
      </section>
    </AdminShell>
  );
}

function splitList(input: string) {
  return input.split(',').map((item) => item.trim()).filter(Boolean);
}

function isValidSlug(value: string) {
  return /^[a-z0-9-]+$/.test(value);
}
