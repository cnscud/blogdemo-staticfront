# Phase 3 Summary — Article Detail Experience

## Delivered

Phase 3 已交付并验证文章详情阅读链路，覆盖详情页路由、单篇文章查询、详情页元信息展示、上一篇/下一篇导航，以及 Markdown 正文渲染的基础与增强能力。

### Public Detail Route
- `/posts/[slug]` — 文章详情页

### Public Detail API
- `GET /api/public/posts/{slug}`

### Detail Data Contract
详情接口当前返回：
- `id`
- `slug`
- `title`
- `description`
- `author`
- `publishedAt`
- `viewCount`（本阶段为展示占位值）
- `category`
- `tags`
- `markdownContent`
- `previousPost`
- `nextPost`

### Markdown Rendering Capabilities Verified
**基础能力**
- 段落
- 标题
- 列表
- 引用
- 链接
- 图片
- 行内代码
- 代码块

**增强能力**
- 表格
- 任务列表
- 锚点标题

## Runtime Status

### Verified
- frontend `next build` passes
- backend tests pass
- backend detail API returns real post detail data
- `/posts/about-this-blog` can render
- `/posts/mysql-index-notes` can render
- `/posts/markdown-rendering-showcase` can render
- previous/next cards can render for first / middle / last boundary cases
- public detail pages still reuse public nav and footer shell

### Verification Article Added
为了验证 Markdown 增强渲染，新增了一篇最小可复现测试文章：
- slug: `markdown-rendering-showcase`

该文章已验证出以下真实页面行为：
- `headingAnchors: 5`
- `tables: 1`
- `codeBlocks: 1`
- `blockquotes: 1`
- `taskListItems: 4`
- `images: 1`
- `navCards: 2`

## Safety / Boundary Notes
- Markdown 渲染链路当前使用前端原文渲染方案，不在后端预渲染 HTML
- 当前明确 `skipHtml`，不解析原始 HTML
- 外链按安全 `rel` 处理
- 阅读次数当前只展示，不做真实累加持久化
- 语法高亮仍未引入，保持在本阶段边界之外
- 相对资源路径未做自动重写；当前只保证绝对 URL 的图片/链接正常渲染

## Seed Data Updates
`backend/src/main/resources/db/data.sql` 现已包含：
- `about-this-blog`
- `mysql-index-notes`
- `markdown-rendering-showcase`

这样数据库重置后仍可复现 Phase 3 的详情页验证样本。

## Known Gaps Left For Later
- 阅读次数真实累加与持久化
- 标签聚合页
- 搜索 / 评论 / 推荐等阅读增强能力
- Markdown 代码语法高亮
- 相对图片与相对链接自动重写策略

## Recommended Next Step
- 继续进入 Phase 4：Admin Management And Metrics
