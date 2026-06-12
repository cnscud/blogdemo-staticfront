"use client";

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '../../../lib/api/auth';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (loading) {
      return;
    }

    setError('');
    setLoading(true);

    try {
      const result = await login({ username, password });
      if (result.success) {
        router.replace('/admin/posts');
        return;
      }
      setError('用户名或密码错误，请检查后重试。若连续失败，请确认管理员账号已初始化。');
    } catch {
      setError('登录失败，请稍后重试。');
    } finally {
      setLoading(false);
      setPassword('');
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void handleLogin();
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <h1 style={{ fontSize: '28px', fontWeight: 600, lineHeight: 1.2, margin: 0 }}>博客管理后台</h1>
        <p style={{ fontSize: '16px', lineHeight: 1.5, color: '#475569', margin: '16px 0 24px' }}>
          使用管理员账号登录以进入博客管理后台。
        </p>
        <form style={{ display: 'grid', gap: '16px' }} onSubmit={handleSubmit}>
          <label style={{ display: 'grid', gap: '8px', fontSize: '14px', fontWeight: 600 }}>
            用户名
            <input
              type="text"
              placeholder="请输入用户名"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={loading}
              style={{ height: '44px', borderRadius: '10px', border: '1px solid #cbd5e1', padding: '0 12px' }}
            />
          </label>
          <label style={{ display: 'grid', gap: '8px', fontSize: '14px', fontWeight: 600 }}>
            密码
            <input
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
              style={{ height: '44px', borderRadius: '10px', border: '1px solid #cbd5e1', padding: '0 12px' }}
            />
          </label>
          {error ? (
            <div
              style={{
                borderRadius: '10px',
                border: '1px solid #fecaca',
                background: '#fef2f2',
                color: '#dc2626',
                padding: '12px 14px',
                fontSize: '16px',
                lineHeight: 1.5,
              }}
            >
              {error}
            </div>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            style={{
              height: '44px',
              width: '100%',
              border: 'none',
              borderRadius: '10px',
              background: '#2563eb',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '登录中...' : '登录后台'}
          </button>
        </form>
      </section>
    </main>
  );
}
