# Phase 3 Research — Article Detail Experience

## Goal

为 Phase 3 生成可执行 planning 之前的技术研究结论，聚焦文章详情读取、Markdown 渲染、上一篇/下一篇导航，以及与现有 Phase 2 公共页结构的衔接方式。

## Current Codebase Facts

### Frontend
- 现有公共页已经形成统一外层结构：`public-page` / `public-page-main` / `public-page-footer`。
- 列表入口已经指向详情路由：`frontend/components/ArticleList.tsx` 中标题链接为 `/posts/${post.slug}`。
- 目前还没有 `frontend/app/posts/[slug]/page.tsx`。
- 目前前端 `package.json` 没有任何 Markdown 渲染依赖，只有 `next` / `react` / `react-dom`。
- SSR API 客户端 `frontend/lib/api/client.ts` 已经收紧，不会静默吞掉服务错误；详情页也应该沿用同一行为。

### Backend
- 当前 public post API 只有列表、分类、归档三类：
  - `GET /api/public/posts`
  - `GET /api/public/posts/category/{slug}`
  - `GET /api/public/posts/archive/{year}`
- 当前 `PublicPostService` 已具备：
  - 已发布文章查询
  - 摘要规则 `description -> markdown_content fallback`
  - 分类 / tags 聚合能力
- 当前没有单篇详情 DTO，也没有按 `slug` 读取详情的 public controller 路由。
- `post` 表字段足以支持详情页一期：`slug`、`title`、`author`、`published_at`、`description`、`markdown_content`。

### Data / Seed
- 当前 `db/data.sql` 已有两篇真实文章，可直接用于详情页和上一篇/下一篇验证：
  - `about-this-blog`
  - `mysql-index-notes`
- About 文章也是普通文章，符合全局规则：详情页实现后 About 文章自然也应具备普通详情能力。

## Locked Product / UI Decisions

From `03-CONTEXT.md` and `03-UI-SPEC.md`:
- 详情页主参考是 `prototypes/quiet-landscape-study/article-detail.html`
- 正文前必须展示：作者、描述、发布时间、阅读次数、分类、tags
- 上一篇 / 下一篇导航沿用原型双卡片模式
- Markdown 渲染范围：
  - 基础：段落、标题、列表、引用、链接、图片、行内代码、代码块
  - 增强：表格、任务列表、锚点标题
- 阅读次数本阶段只展示，不做真实累加持久化

## Recommended Technical Direction

### 1. Backend API shape

建议新增一个详情接口，而不是把列表接口扩展成兼容详情的多形态返回：

- `GET /api/public/posts/{slug}`

建议返回单独 DTO，例如：
- `id`
- `slug`
- `title`
- `description`
- `author`
- `publishedAt`
- `viewCount`（本阶段可为 placeholder / default value）
- `category`
- `tags`
- `markdownContent`
- `previousPost`（最小卡片信息：slug + title）
- `nextPost`（最小卡片信息：slug + title）

这样前端详情页一次请求就能拿到完整阅读数据，不必拼多个接口。

### 2. Previous / next semantics

当前列表语义已经锁定为“按发布时间倒序”。详情页上一篇/下一篇建议沿用同一排序世界观：
- 以 `published_at desc, id desc` 作为阅读顺序基准
- “上一篇” = 当前文章之前的那篇（更新/更靠前）
- “下一篇” = 当前文章之后的那篇（更旧/更靠后）

无论具体文案如何，planner 需要明确排序规则只存在一份，避免列表顺序与详情导航顺序冲突。

### 3. Markdown rendering stack

由于当前前端没有 Markdown 渲染依赖，Phase 3 最稳的实现路径是在前端直接引入标准 React Markdown 渲染链路，而不是后端预渲染 HTML。

推荐方向：
- `react-markdown`
- `remark-gfm`（表格、任务列表）
- `rehype-slug`（标题锚点 id）
- 视需要补一个轻量 anchor-link 方案（自定义 heading renderer 即可）

原因：
- 与“Markdown 原文存数据库”模型一致
- 不需要后端引入 HTML 生成与 sanitize 负担
- 更贴合 Next.js App Router 页面渲染方式
- GFM 能直接覆盖表格 / task list 需求

### 4. Styling approach

详情页应继续在 `frontend/app/globals.css` 中扩展 Phase 2 已有 token 与公共壳层，而不是额外引入 CSS framework 或局部 design reset。

建议新增 detail/prose 相关样式块：
- detail hero / detail article shell
- detail meta row
- summary block
- prose typography
- image / code block / table / blockquote / task list styling
- previous/next cards

### 5. Error and empty behavior

详情页不是简单列表页，因此需要至少考虑两类状态：
- slug 不存在 / 未发布 → 详情页空态或 404 风格页面，但仍在公共壳层内
- 接口失败 → 沿用 SSR 报错语义，不做静默 fallback

因为全局 UI 合同要求 detail error/empty states 仍处于公共页 shell 中，planner 需要明确这一点。

## Risks And Implementation Notes

### Risk 1 — Markdown image handling
Phase 3 需要正确显示图片，但当前种子数据里还没有真实文章图片样例。实现上可先保证 Markdown image 标签能正常渲染与样式化，图片上传与本地文件访问路径问题仍属于后续 Phase 4。

### Risk 2 — Reading count field without persistence
产品要求 Phase 3 展示阅读次数但不真实累加，因此 planner 应明确 placeholder 来源：
- 优先后端 detail DTO 提供 `viewCount` 字段
- 当前值可固定 0 或最小 placeholder 语义
- 不在本阶段写数据库

### Risk 3 — Previous / next with tiny dataset
当前只有两篇文章，验证时 one-sided navigation 会频繁出现。planner 应明确首篇/末篇边界表现，避免空卡片或布局崩掉。

### Risk 4 — Dev server `.next` instability
Phase 2 收尾时已经碰到 `next dev` 产物不一致导致的 module missing / 404 资源问题。Phase 3 开发与验证时，如动态路由页再次出现不稳定，优先清理 `frontend/.next` 并重启 dev server，再判断是否为代码缺陷。

## Planning Implications

Phase 3 适合拆成两张计划：

### 03-01 — Detail data + route shell
- backend: detail DTO + service + controller + tests
- frontend: `/posts/[slug]` 页面壳层、元信息、summary、previous/next cards 占位接线

### 03-02 — Markdown rendering + runtime polish
- install markdown rendering deps
- implement prose rendering + GFM + heading anchors
- style images/code/tables/task lists
- runtime verification with seed articles

## Recommendation To Planner

优先做“一次请求拿到完整详情数据”的后端接口，再做前端详情页与 Markdown 渲染，不要先把前端做成多接口拼装页面。这样更容易验证 previous/next、viewCount placeholder、分类/tags 与 About 文章的一致性。
