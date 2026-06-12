# Phase 2 Summary — Public Listing And Navigation

## Delivered

Phase 2 已交付并验证一套可运行的公共页面与数据链路，覆盖首页、分类页、年份归档页、About 页，以及支撑这些页面的 public API、前端公共组件和最小可复现种子数据。

### Public Pages
- `/` — 首页文章列表
- `/category/[slug]` — 分类列表页
- `/archive/[year]` — 年份归档页
- `/about` — About 内容页

### Public Components
- `PublicNav`
- `SidebarFacets`
- `ArticleList`
- `Pagination`
- `SiteFooter`

### Public API
- `GET /api/public/site`
- `GET /api/public/site/categories`
- `GET /api/public/site/archives`
- `GET /api/public/posts`
- `GET /api/public/posts/category/{slug}`
- `GET /api/public/posts/archive/{year}`
- `GET /api/public/site/about`

### Data And Initialization
- `PublicSiteService` 已接入真实 `site_config` 查询
- `PublicPostService` 已接入真实 `post` / `category` / `post_category` 查询
- `/about` 已通过 `site_config.about_post_id` 读取真实文章内容
- `backend/src/main/resources/db/data.sql` 已补入最小验证数据，可复现首页、分类、归档和 About 内容
- 数据库中的 `post_category` / `post_tag` 结构已按当前 schema 合同升级为带 `id` 主键的关联表

### Visual Direction
- 公共页面默认视觉参考采用 `prototypes/quiet-landscape-study/`
- 已将青黛山岚色板、轻边框、弱页脚分隔和更安静的内容阅读感落到 `frontend/app/globals.css`
- 页脚以下剩余区域已与页脚保持同色，同时不改变中间内容区背景

## Runtime Status

### Verified
- frontend `next build` passes
- backend tests pass
- frontend dev server runs on port 3000
- backend runs on port 8080
- `/` can render with real content
- `/category/mysql` can render with real content
- `/archive/2026` can render with real content
- `/about` can render with real content
- custom links can render in public navigation
- `frontend/.next` 脏状态导致的 dev 资源 404 已通过清理缓存并重启恢复

### UX Tweaks Completed During UAT
- 去掉公共页面链接默认下划线
- 页面整体底色向 `quiet-landscape-study` 靠拢
- 文章列表允许弱化展示 tags，主要服务于后续搜索与内容识别，而不作为本阶段主视觉焦点
- 文章列表补充分类信息
- 分类页 / 年份页的当前筛选文案移到右侧列表上方
- `listing-header` 增加轻底色、圆角和边框状态
- 页脚以下剩余区域颜色与页脚对齐，但中间内容区颜色保持不变

## Intentionally Not Delivered In Phase 2
- 文章详情正文页实现
- 标签聚合页
- 复合筛选（分类 + 年份叠加）
- 后台文章管理 UI
- 富文本编辑器
- 真实访问数累计模型（本阶段仍为 placeholder / 默认值语义）

## Notes
- About 入口已经不再是死链接，而是由站点配置驱动的真实内容入口
- `/api/public/*` rewrite 已补到 `frontend/next.config.ts`
- SSR fallback 已收紧，不再在通用 client 中静默吞掉服务错误
- 当前 public API 已不再依赖样例返回，但初始化演示数据仍保持最小基线规模

## Recommended Next Step
- 继续进入 Phase 3：Article Detail Experience
- 如需减少 dev 态偶发 `.next` 资源异常，可后续再单独排查 Next.js dev bundler 稳定性
