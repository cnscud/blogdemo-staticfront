import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { ApiSmokePanel } from '../lib/diagnostics/ApiSmokePanel';

export function HomePlaceholderPage() {
  return (
    <AppShell title="静态前端迁移首页" description="这是阶段 1 的占位首页，用于验证 React Router、全局样式与 API 契约。">
      <div style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/about">/about</Link>
          <Link to="/posts/demo-slug">/posts/:slug</Link>
          <Link to="/admin/login">/admin/login</Link>
          <a href="/editor-lab/cherry.html" target="_blank" rel="noreferrer">/editor-lab/cherry.html</a>
        </div>
      </div>
      <ApiSmokePanel />
    </AppShell>
  );
}
