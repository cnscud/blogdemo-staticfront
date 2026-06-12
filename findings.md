# 发现与决策

## 需求
- 当前项目的前端是前后端分离架构，但前端仍需要启动 Node/Next.js 服务。
- 用户希望将前端改造成纯静态部署方式：只需要 nginx 提供 HTML/CSS/JS 文件，不再运行前端 Node 服务。
- 后端仍保留为独立服务。
- 用户强调要有非常好的质量控制，因此方案必须包含：分阶段实施、风险识别、验收标准、回滚策略。

## 研究发现
- 当前前端使用 Next.js App Router 目录结构（`frontend/app/**`），说明现状不是简单静态资源目录，而是框架型运行方式。
- 首页、详情页、分类页、归档页、about 页都显式使用了 `dynamic = 'force-dynamic'` 与 `generateMetadata()`，说明公开页当前依赖服务端请求后端 API 进行动态渲染与元数据生成，而不是单纯静态导出。
- 详情页使用 `notFound()`、`next/link`、动态路由参数，管理端还大量使用 `next/navigation` 的 `useRouter` / `usePathname` / `useParams`，说明如果去掉 Next.js 运行时，需要整体替换路由实现，而不是只改构建命令。
- 当前前端通过 `frontend/lib/api/client.ts` 中的 `process.env.INTERNAL_API_BASE_URL ?? process.env.API_BASE_URL ?? 'http://127.0.0.1:8080'` 访问后端；在浏览器端会直接请求相对路径 `/api/...`，而当前 `next.config.ts` 依赖 Next.js rewrites 将 `/api/*` 代理到 `http://localhost:8080`。静态化后，这层代理必须改由 nginx 或显式后端域名承担。
- 当前页面既有公开站点页面，也有管理端页面；静态化不仅影响公开页，也会影响 `/admin/**` 登录态、上传、编辑器等复杂交互。
- `CherryMarkdownEditor` 依赖本地静态资源 `/editor-lab/*`，这部分更接近静态资源分发，天然适合 nginx 托管。
- 当前站点 metadata 通过服务端 `fetchSiteInfo()` / `fetchPostDetail()` 动态生成；如果改为纯静态客户端应用，SEO 与首屏 metadata 能力会弱化，除非引入预生成数据或构建期抓取。
- 风险核心不在“能否把文件打包成静态”，而在于：路由模型、数据获取模式、部署路径、缓存策略、登录态行为和回归范围会整体变化。

## 技术决策
| 决策 | 理由 |
|------|------|
| 优先评估“迁移为纯静态客户端应用”而非继续保留 Next.js 运行时 | 用户明确要求不再启动前端 Node 服务 |
| 推荐目标形态为 `Vite + React + React Router + nginx` | 当前 Next.js 运行时依赖较重，硬做静态导出收益低且复杂度高 |
| API 路径保持 `/api/*` 不变，由 nginx 反向代理到 Spring Boot | 可最大限度降低前后端接口改造范围，并避免 cookie/cors 复杂度上升 |
| 公开页与管理页统一纳入同一静态前端工程 | 用户要求不再运行前端 Node 服务，终态应彻底脱离 Next 运行时 |
| 质量控制采用“切片迁移 + 每阶段质量门 + 全链路验收” | 该调整影响面广，适合高质量控制模式 |
| 第一阶段优先保功能与部署稳定性，不优先保留 SSR SEO 能力 | 当前 SEO 依赖服务端 metadata，静态化时应先控制迁移风险 |
| 上传与 `/uploads/*` 目录应从前端工程语义中解耦 | 静态部署后上传资源不应继续依附原 Next 工程目录 |

## 遇到的问题
| 问题 | 解决方案 |
|------|---------|
| 目前尚未完成对所有页面数据获取方式和 Next.js 特性的逐项核对 | 下一步通过代码阅读补全依赖地图，再定迁移路线 |
| 第一阶段如果同时迁业务页面，范围会失控 | 第一阶段只搭建新静态前端骨架与 API/部署契约，不迁公开页与 admin 业务页 |
| 本机 npm 默认 registry 指向腾讯镜像，安装新工程依赖时出现缺包 404 | 对阶段性实施默认使用官方 npm registry 安装，避免镜像缺包阻塞迁移 |

## 资源
- 当前仓库前端：`frontend/app/**`, `frontend/components/**`, `frontend/lib/api/**`
- 当前后端：`backend/src/main/java/**`
- 项目说明：`README.md`

## 视觉/浏览器发现
- `frontend-static` 开发服务已成功启动，并确认首页可达（HTTP 200）。
- `frontend-static/public/editor-lab/cherry.html` 已成功通过开发服务访问（HTTP 200），说明静态资源复制与托管路径成立。
- 后端已成功启动，`http://127.0.0.1:8080/api/health` 返回 200。
- 通过 `frontend-static` 的开发服务实际验证了 `/api/*` 代理链路：
  - `/api/public/site` 返回 200
  - `/api/public/posts?page=1&size=2` 返回 200
  - `/api/admin/auth/me` 返回 200 且 `authenticated=false`
- 说明第一阶段建立的 Vite 代理契约、浏览器导向 API client 与未登录态 admin 接口访问都已跑通。
- 第二阶段首批迁移已通过浏览器快照验证：首页已经渲染出站点标题、分类/年份侧栏、文章列表与 footer；`/about` 已渲染“关于这个博客”标题与正文 markdown 内容。
- 当前公开页共享组件（`ArticleList`、`PublicNav`、`SidebarFacets`、`SiteFooter`、`Pagination`、`MarkdownProse`）已完成 React Router 版本迁移，可作为后续 category/archive/detail 的复用基础。
- `category/mysql` 页面已通过浏览器快照验证：显示“分类：mysql”，并实际渲染 MySQL 分类下的文章列表。
- `archive/2026` 页面已通过浏览器快照验证：显示“年份归档：2026”，并实际渲染 2026 年文章列表。
- 详情页 `/posts/about-this-blog` 已通过浏览器快照验证：已渲染标题、作者/时间/阅读数、markdown 正文以及上一篇/下一篇导航。
- 不存在文章 `/posts/missing-post` 已通过浏览器快照验证：页面显示“文章内容暂时无法加载 / 未找到对应文章”，说明客户端 404 分支已跑通。
- 说明首页 / about / category / archive / detail 五类公开页已经完成客户端化迁移并跑通真实后端数据与错误分支。
- admin 登录链路已完成首轮迁移：未登录访问 `/admin/posts` 会回到 `/admin/login`，登录表单提交后浏览器已进入 `/admin/posts`，并渲染出管理员 `admin` 的后台壳与退出按钮。
- 追加的“登录后再调用 `/api/admin/auth/me` 做 API 级确认”被权限分类器拦截，因为它把使用当前管理员凭据的浏览器登录判断为高风险认证操作；因此本轮已完成浏览器级验证，但未做额外 API 复核。
- 管理端后续可继续迁移 `posts/categories/settings/links/images` 页面，但若还需要我再次主动执行管理员登录动作，最好由用户明确授权使用当前开发管理员凭据。
- `admin/posts` 列表页已完成真实迁移：浏览器快照确认页面已渲染文章表格、状态、分类、更新时间以及“编辑/删除/新建文章”入口。
- 说明管理端迁移已经从“登录壳”推进到“受保护数据列表页”，后续可继续进入 settings/categories/links/images，再处理 editor/upload 高风险链路。
- `admin/settings` 页面已完成真实迁移：浏览器快照确认页面已渲染当前站点名称、描述、About 文章下拉、备案文案与备案链接，说明读取链路已跑通。
- 追加的“直接请求 `/api/admin/site-config` 做 API 级读取复核”被权限分类器拦截，因为它将其判断为受保护管理端读取；因此本轮完成了页面级加载验证，但未做额外受保护 API 直查。
- 在得到用户明确授权后，已对“备案文案”执行最小可回滚保存验证：先改为 `备案信息占位 [SAVE-CHECK]` 并成功保存，再恢复为 `备案信息占位` 并再次保存成功。
- 两次保存后页面都出现“站点配置已保存。”提示，且最终快照确认备案文案已恢复原值，说明 `admin/settings` 保存链路已跑通且未留下配置副作用。
- 站点配置页现在已经完成“读取 + 保存 + 恢复”的完整闭环验证。

---
*每执行2次查看/浏览器/搜索操作后更新此文件*
*防止视觉信息丢失*