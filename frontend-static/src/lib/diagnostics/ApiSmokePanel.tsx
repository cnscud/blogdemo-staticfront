import { useState } from 'react';
import { fetchCurrentSession } from '../api/auth';
import { fetchHomePosts } from '../api/posts';
import { fetchSiteInfo } from '../api/site';
import { API_BASE_URL } from '../config/env';

const buttonStyle = {
  height: 40,
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  background: '#fff',
  cursor: 'pointer',
  padding: '0 14px',
};

export function ApiSmokePanel() {
  const [output, setOutput] = useState('点击下面按钮验证静态前端与后端 API 契约。');
  const [loading, setLoading] = useState<string | null>(null);

  async function run(label: string, task: () => Promise<unknown>) {
    setLoading(label);
    try {
      const data = await task();
      setOutput(JSON.stringify(data, null, 2));
    } catch (error) {
      setOutput(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(null);
    }
  }

  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <div style={{ padding: 16, borderRadius: 16, background: '#ffffff', border: '1px solid #cbd5e1' }}>
        <h2 style={{ marginTop: 0 }}>API Smoke Test</h2>
        <p style={{ color: '#475569', marginTop: 0 }}>当前 API_BASE_URL：<code>{API_BASE_URL}</code></p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" style={buttonStyle} onClick={() => run('site', fetchSiteInfo)} disabled={loading !== null}>测试站点信息</button>
          <button type="button" style={buttonStyle} onClick={() => run('posts', () => fetchHomePosts())} disabled={loading !== null}>测试文章列表</button>
          <button type="button" style={buttonStyle} onClick={() => run('session', fetchCurrentSession)} disabled={loading !== null}>测试登录态</button>
        </div>
      </div>
      <pre style={{ margin: 0, padding: 16, borderRadius: 16, background: '#0f172a', color: '#e2e8f0', overflowX: 'auto', minHeight: 220 }}>{loading ? `正在执行 ${loading}...` : output}</pre>
    </section>
  );
}
