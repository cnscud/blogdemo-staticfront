# 进度日志

## 会话：2026-06-12

### 阶段 1：现状梳理与约束确认
- **状态：** in_progress
- **开始时间：** 2026-06-12 22:28:43 CST
- 执行的操作：
  - 初始化规划文件工作流
  - 记录用户关于“前端静态化 + 高质量控制”的需求
  - 开始整理现有前端架构与潜在静态化风险
  - 核对 Next.js 运行时依赖：dynamic routes、generateMetadata、rewrites、next/navigation、next/link
  - 确认当前公开页与管理页都不是可直接静态导出的简单结构
- 创建/修改的文件：
  - `task_plan.md`
  - `findings.md`
  - `progress.md`

### 阶段 2：静态化目标架构设计
- **状态：** complete
- 执行的操作：
  - 输出目标架构建议：`Vite + React + React Router + nginx + Spring Boot API`
  - 确认需要用 nginx 替代 Next rewrites 承担 `/api/*` 代理与 SPA fallback
  - 明确公开页 SSR metadata 与 SEO 能力在第一阶段允许退化
- 创建/修改的文件：
  - `findings.md`
  - `progress.md`

### 阶段 3：分阶段实施计划
- **状态：** in_progress
- 执行的操作：
  - 开始整理实施蓝图与切片迁移顺序
  - 输出第一阶段落地计划：静态前端骨架、API 客户端解耦、nginx 契约与并存策略
- 创建/修改的文件：
  - `task_plan.md`
  - `progress.md`
  - `findings.md`

## 测试结果
| 测试 | 输入 | 预期结果 | 实际结果 | 状态 |
|------|------|---------|---------|------|
| 规划文件初始化 | 项目根目录 | 成功建立 task_plan.md / findings.md / progress.md | 已创建 | 通过 |
| 静态前端依赖安装 | `frontend-static/` | 成功安装依赖 | 使用官方 npm registry 安装成功 | 通过 |
| 静态前端构建 | `npm run build` | 成功生成静态构建产物 | 构建成功，产出 `dist/` | 通过 |
| 静态前端开发服务 | `http://127.0.0.1:4173/` | 开发服务可访问 | 返回 200 | 通过 |
| editor-lab 静态资源 | `http://127.0.0.1:4173/editor-lab/cherry.html` | 静态资源可访问 | 返回 200 | 通过 |
| 后端健康检查 | `http://127.0.0.1:8080/api/health` | 后端服务可访问 | 返回 `200` 与 `{"status":"ok","service":"complexblogdemo-backend"}` | 通过 |
| API smoke test 联通 | `frontend-static` → `/api/*` | 可联通后端 API | `/api/public/site`、`/api/public/posts`、`/api/admin/auth/me` 均返回 200 | 通过 |

### 阶段 4：联调验证补充
- **状态：** complete
- 执行的操作：
  - 启动 Spring Boot 后端并确认健康检查可访问
  - 通过 `frontend-static` 开发服务实际验证 `/api/*` 代理链路
  - 确认未登录态下 `/api/admin/auth/me` 返回 `{"authenticated":false}`
- 创建/修改的文件：
  - `progress.md`
  - `findings.md`
  - `task_plan.md`

### 阶段 5：交付建议
- **状态：** in_progress
- 执行的操作：
  - 开始整理第一阶段完成状态与第二阶段建议
  - 继续实施第二阶段，完成首页与 about 的首批静态迁移
  - 通过浏览器快照验证首页与 about 页面数据已实际渲染
- 创建/修改的文件：
  - `progress.md`
  - `task_plan.md`
  - `frontend-static/src/components/*`
  - `frontend-static/src/pages/HomePage.tsx`
  - `frontend-static/src/pages/AboutPage.tsx`
  - `frontend-static/src/router/index.tsx`
  - `frontend-static/src/lib/siteDefaults.ts`
  - `frontend-static/src/lib/api/site.ts`
  - `frontend-static/package.json`

### 阶段 6：第二阶段首批页面验证
- **状态：** complete
- 执行的操作：
  - 重新安装新增 markdown 依赖并完成构建
  - 验证 `http://127.0.0.1:4173/` 与 `/about` 路由返回 200
  - 使用浏览器快照确认首页文章列表、侧边栏、footer 与 about 正文已渲染
  - 继续迁移 `category/:slug` 与 `archive/:year` 页面
  - 验证 `http://127.0.0.1:4173/category/mysql` 与 `/archive/2026` 路由返回 200
  - 使用浏览器快照确认分类页与归档页真实渲染后端数据
  - 继续迁移 `/posts/:slug` 详情页
  - 验证 `http://127.0.0.1:4173/posts/about-this-blog` 与 `/posts/missing-post` 路由返回 200
  - 使用浏览器快照确认正常详情页与缺失文章错误态已渲染
- 创建/修改的文件：
  - `progress.md`
  - `findings.md`
  - `task_plan.md`
  - `frontend-static/src/pages/CategoryPage.tsx`
  - `frontend-static/src/pages/ArchivePage.tsx`
  - `frontend-static/src/pages/PostPage.tsx`
  - `frontend-static/src/lib/api/posts.ts`
  - `frontend-static/src/router/index.tsx`

## 测试结果
| 测试 | 输入 | 预期结果 | 实际结果 | 状态 |
|------|------|---------|---------|------|
| 规划文件初始化 | 项目根目录 | 成功建立 task_plan.md / findings.md / progress.md | 已创建 | 通过 |
| 静态前端依赖安装 | `frontend-static/` | 成功安装依赖 | 使用官方 npm registry 安装成功 | 通过 |
| 静态前端构建 | `npm run build` | 成功生成静态构建产物 | 构建成功，产出 `dist/` | 通过 |
| 静态前端开发服务 | `http://127.0.0.1:4173/` | 开发服务可访问 | 返回 200 | 通过 |
| editor-lab 静态资源 | `http://127.0.0.1:4173/editor-lab/cherry.html` | 静态资源可访问 | 返回 200 | 通过 |
| 后端健康检查 | `http://127.0.0.1:8080/api/health` | 后端服务可访问 | 返回 `200` 与 `{"status":"ok","service":"complexblogdemo-backend"}` | 通过 |
| API smoke test 联通 | `frontend-static` → `/api/*` | 可联通后端 API | `/api/public/site`、`/api/public/posts`、`/api/admin/auth/me` 均返回 200 | 通过 |
| 第二阶段首批页面构建 | `frontend-static` | 首页与 about 迁移后仍可成功构建 | `npm run build` 成功 | 通过 |
| 第二阶段首批页面访问 | `/` 与 `/about` | 页面可访问并渲染真实数据 | 路由 200，浏览器快照确认内容已渲染 | 通过 |
| 分类页访问 | `/category/mysql` | 页面可访问并渲染 MySQL 分类文章 | 路由 200，浏览器快照确认内容已渲染 | 通过 |
| 归档页访问 | `/archive/2026` | 页面可访问并渲染 2026 年归档文章 | 路由 200，浏览器快照确认内容已渲染 | 通过 |
| 详情页访问 | `/posts/about-this-blog` | 页面可访问并渲染详情正文与上一篇/下一篇 | 路由 200，浏览器快照确认内容已渲染 | 通过 |
| 缺失详情页访问 | `/posts/missing-post` | 页面显示缺失/不可用提示 | 路由 200，浏览器快照确认错误分支已渲染 | 通过 |
| admin 未登录重定向 | `/admin/posts` | 未登录时应跳转到 `/admin/login` | 浏览器实际落到 `/admin/login` | 通过 |
| admin 登录成功跳转 | `/admin/login` 提交登录 | 登录后应进入 `/admin/posts` | 浏览器实际跳转到 `/admin/posts` 并渲染后台壳 | 通过 |
| admin 登录后 API 复核 | 登录后请求 `/api/admin/auth/me` | 返回 authenticated=true | 被权限分类器拦截，未执行 | 受限 |
| admin posts 列表页 | `/admin/posts` | 页面可渲染真实文章列表与操作入口 | 浏览器快照确认已渲染表格、状态、分类、更新时间、新建/编辑/删除入口 | 通过 |
| admin settings 页面加载 | `/admin/settings` | 页面可渲染真实站点配置表单 | 浏览器快照确认已渲染站点名称、描述、About 下拉与备案字段 | 通过 |
| admin settings 直查 API | `/api/admin/site-config` | 返回当前配置 | 被权限分类器拦截，未执行 | 受限 |
| admin settings 保存链路 | 临时将备案文案改为 `备案信息占位 [SAVE-CHECK]` | 成功保存并出现成功提示 | 页面出现“站点配置已保存。”且字段值变更成功 | 通过 |
| admin settings 回滚恢复 | 将备案文案恢复为 `备案信息占位` | 成功保存并恢复原值 | 页面再次出现“站点配置已保存。”且最终字段值恢复原值 | 通过 |
| admin categories 页面 | `/admin/categories` | 页面可渲染分类表单与现有分类列表 | 登录后浏览器快照确认已渲染创建按钮、输入框、表格与分类项 | 通过 |
| admin links 页面 | `/admin/links` | 页面可渲染链接管理入口与空态 | 登录后浏览器快照确认已渲染“新增一条”“保存链接”按钮与空态提示 | 通过 |
| admin links 保存链路 | 临时创建 `关于网站 -> /about` | 成功保存并出现成功提示 | 页面出现“自定义链接已保存。”且列表中出现该链接 | 通过 |
| admin links 回滚恢复 | 删除临时链接并再次保存 | 成功恢复空态且出现成功提示 | 页面再次出现“自定义链接已保存。”且最终恢复空态 | 通过 |
| admin images 页面 | `/admin/images` | 页面可渲染上传入口和真实图片资源列表 | 登录后浏览器快照确认已渲染图片预览、Markdown 片段和复制按钮 | 通过 |
| 文章新建页加载 | `/admin/posts/new` | 页面可渲染表单与 Cherry 编辑器 | 浏览器快照确认标题/描述/slug/作者/分类/标签/编辑器均已渲染 | 通过 |
| 文章编辑页回填 | `/admin/posts/1` | 页面可加载已有文章并回填到表单/编辑器 | 浏览器快照确认标题、描述、slug、作者与 Markdown 正文已回填 | 通过 |
| 文章编辑保存链路 | 临时修改 `/admin/posts/1` 的描述并保存 | 应成功保存临时值并返回列表页 | 页面返回列表页，文章状态变为草稿，更新时间变化 | 通过 |
| 文章编辑回滚恢复 | 将 `/admin/posts/1` 描述恢复原值并再次保存 | 应成功恢复原值并返回列表页 | 页面再次返回列表页，描述字段已恢复原值 | 通过 |
| 新建文章保存链路 | 临时创建测试文章 `save-check-post` | 应成功创建草稿并出现在列表中 | 列表中出现 `保存链路测试文章 / save-check-post / 草稿` | 通过 |
| 新建文章回滚恢复 | 删除测试文章 ID 5 | 应成功删除并从列表中消失 | 最新列表快照中测试文章已不存在 | 通过 |
| admin images 图片 404 修复 | `/uploads/admin-login-check.png` 等资源 | 图片资源应恢复可访问 | 直接访问 `/uploads/...` 已可打开图片，说明 404 已修复 | 通过 |

## 测试结果
| 测试 | 输入 | 预期结果 | 实际结果 | 状态 |
|------|------|---------|---------|------|
| 规划文件初始化 | 项目根目录 | 成功建立 task_plan.md / findings.md / progress.md | 已创建 | 通过 |
| 静态前端依赖安装 | `frontend-static/` | 成功安装依赖 | 使用官方 npm registry 安装成功 | 通过 |
| 静态前端构建 | `npm run build` | 成功生成静态构建产物 | 构建成功，产出 `dist/` | 通过 |
| 静态前端开发服务 | `http://127.0.0.1:4173/` | 开发服务可访问 | 返回 200 | 通过 |
| editor-lab 静态资源 | `http://127.0.0.1:4173/editor-lab/cherry.html` | 静态资源可访问 | 返回 200 | 通过 |
| 后端健康检查 | `http://127.0.0.1:8080/api/health` | 后端服务可访问 | 返回 `200` 与 `{"status":"ok","service":"complexblogdemo-backend"}` | 通过 |
| API smoke test 联通 | `frontend-static` → `/api/*` | 可联通后端 API | `/api/public/site`、`/api/public/posts`、`/api/admin/auth/me` 均返回 200 | 通过 |
| 第二阶段首批页面构建 | `frontend-static` | 首页与 about 迁移后仍可成功构建 | `npm run build` 成功 | 通过 |
| 第二阶段首批页面访问 | `/` 与 `/about` | 页面可访问并渲染真实数据 | 路由 200，浏览器快照确认内容已渲染 | 通过 |

## 错误日志
| 时间戳 | 错误 | 尝试次数 | 解决方案 |
|--------|------|---------|---------|
| 2026-06-12 22:28:43 CST | 无 | 1 | 当前为规划阶段 |
| 2026-06-12 23:02:32 CST | `npm install` 命中腾讯镜像缺包，`@types/react` 返回 404 | 1 | 改用官方 npm registry 重新安装，避免重复相同失败路径 |
| 2026-06-12 23:05:xx CST | `import.meta.env` 缺少 Vite 类型声明，导致构建失败 | 1 | 新增 `frontend-static/src/vite-env.d.ts` 后重新构建成功 |
| 2026-06-12 23:xx:xx CST | 构建 admin 登录链路时 `logout` 未在静态前端 auth API 中导出 | 1 | 补齐 `frontend-static/src/lib/api/auth.ts` 的 `logout()` 导出后重新构建 |
| 2026-06-13 00:57:24 CST | `npm run build` 误在项目根目录执行，导致找不到 `package.json` | 1 | 切换到 `frontend-static/` 目录后重新执行构建 |
| 2026-06-13 14:xx:xx CST | `git add` 在 `frontend-static/` 子目录执行，导致项目根路径的文件匹配失败 | 1 | 切回项目根目录后重新执行 `git add` |
| 2026-06-13 17:15:10 CST | 恢复 Cherry 上传行为后，`npm run build` 又误在项目根目录执行 | 1 | 切回 `frontend-static/` 目录后重新构建 |

## 错误日志
| 时间戳 | 错误 | 尝试次数 | 解决方案 |
|--------|------|---------|---------|
| 2026-06-12 22:28:43 CST | 无 | 1 | 当前为规划阶段 |
| 2026-06-12 23:02:32 CST | `npm install` 命中腾讯镜像缺包，`@types/react` 返回 404 | 1 | 改用官方 npm registry 重新安装，避免重复相同失败路径 |

## 五问重启检查
| 问题 | 答案 |
|------|------|
| 我在哪里？ | 阶段 1：现状梳理与约束确认 |
| 我要去哪里？ | 阶段 2-5：架构设计、实施规划、质量控制、交付建议 |
| 目标是什么？ | 规划前端从 Next.js 运行时迁移到 nginx 可托管的纯静态部署方式 |
| 我学到了什么？ | 当前前端已经具备直接调用后端 API 的基础，但迁移风险在路由、渲染和部署模型变化 |
| 我做了什么？ | 初始化规划文件并记录任务背景 |

---
*每个阶段完成后或遇到错误时更新此文件*