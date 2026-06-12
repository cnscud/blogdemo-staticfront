import { AppShell } from '../components/AppShell';
import { ApiSmokePanel } from '../lib/diagnostics/ApiSmokePanel';

export function AdminLoginPlaceholderPage() {
  return (
    <AppShell title="/admin/login" description="阶段 1 管理登录占位页：当前先验证路由、API 契约与后续 session 迁移基础。">
      <ApiSmokePanel />
    </AppShell>
  );
}
