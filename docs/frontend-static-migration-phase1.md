# Frontend Static Migration - Phase 1

## 阶段目标
- 建立 `frontend-static/` 静态前端骨架
- 建立浏览器导向的 API client
- 固定 nginx 与 `/api/*` 的部署契约
- 保持旧 `frontend/` 作为稳定基线

## 当前状态
- `frontend/`：现有 Next.js 前端，继续保留并作为当前可运行基线
- `frontend-static/`：新的 Vite + React + React Router 静态前端骨架
- `deploy/nginx/blogdemo-static.conf`：静态部署契约草稿

## 阶段 1 不包含
- 不迁移公开站点业务页面
- 不迁移管理端业务页面
- 不迁移编辑器业务逻辑
- 不切换生产流量到 nginx 静态前端

## 本阶段验收
1. `frontend-static` 可以安装依赖并启动
2. `frontend-static` 可以成功 build
3. 路由占位页可访问
4. API smoke test 可以访问 `/api/public/*` 与 `/api/admin/auth/me`
5. `editor-lab/*` 静态资源可访问
6. 旧 `frontend/` 保持不变

## 下一阶段建议
- 第二阶段只迁移公开页
- 第三阶段再迁移 admin 登录态与管理页
- 编辑器与上传链路放在后续单独阶段处理
