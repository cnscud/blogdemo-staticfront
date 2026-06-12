# Phase 3: Article Detail Experience - Context

**Gathered:** 2026-05-11
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段只交付面向访客的文章详情阅读体验：文章详情页路由、单篇文章查询、Markdown 正文渲染、详情页元信息展示、tags 展示，以及上一篇/下一篇导航。它不实现文章阅读次数的真实累加持久化，不扩展后台管理能力，不新增标签聚合页，也不引入搜索、评论或其他新阅读能力。

</domain>

<decisions>
## Implementation Decisions

### 详情页视觉与结构
- **D-01:** 文章详情页以 `prototypes/quiet-landscape-study/article-detail.html` 作为主参考，而不是重新发明新的详情页结构。
- **D-02:** 详情页正文前保留这些信息：作者、描述、发布时间、阅读次数、分类、tags。
- **D-03:** 详情页整体阅读感继续沿用 Phase 2 已落下来的 quiet-landscape-study 公共视觉方向。

### 上一篇 / 下一篇导航
- **D-04:** 上一篇 / 下一篇导航沿用 `article-detail.html` 原型里的做法，不额外增强，也不弱化。
- **D-05:** 上一篇 / 下一篇导航放在正文阅读链路内，作为详情页的一部分，而不是拆成独立推荐模块。

### Markdown 渲染范围
- **D-06:** Markdown 正文基础渲染至少包括：段落、各级标题、列表、引用、链接、图片、行内代码、代码块。
- **D-07:** 在基础渲染之外，再补一层轻增强：表格、任务列表、锚点标题。
- **D-08:** 本阶段目标是技术博客可读性，不追求额外扩展成完整内容编辑/增强生态。

### 阅读次数边界
- **D-09:** Phase 3 先展示阅读次数字段与位置，但不实现真实累加持久化。
- **D-10:** 真实“每次打开累计 +1”的访问统计能力仍留在后续 metrics/admin phase，不在本阶段提前吃掉。

### Inherited Decisions From Prior Phases
- **D-11:** About 页面来自普通文章中的一篇，且该文章仍保留在普通文章列表中。
- **D-12:** tags 在首版要在文章列表页和详情页展示，但不做 tag 聚合页。
- **D-13:** 公共页面继续沿用前后端分离架构：Next.js + Spring Boot + MyBatis-Plus + MySQL。
- **D-14:** 文章详情入口来自列表页现有文章链接，需要补齐真实详情页路由，而不是重新设计入口模型。

### Claude's Discretion
- 详情页中元信息的具体排版层级、间距、分组方式可由后续研究和规划决定，但不能违背“原型优先 + 信息完整”的方向。
- Markdown 渲染技术选型、样式细节和锚点呈现方式可由后续研究与规划决定，只要满足上述渲染能力边界。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 项目与需求基线
- `.planning/PROJECT.md` — 项目定位、技术约束、全局产品边界与 About / links / tags 的既定事实
- `.planning/REQUIREMENTS.md` — Phase 3 直接对应 `POST-01`、`POST-03`、`POST-04`、`POST-06`，并间接关联 `POST-07`
- `.planning/ROADMAP.md` — Phase 3 的目标、成功标准与两步计划拆分
- `.planning/STATE.md` — 当前项目状态，Phase 2 已完成并已验证真实查询链路

### 上一阶段交付与约束
- `.planning/phases/02-public-listing-and-navigation/02-CONTEXT.md` — Phase 2 已锁定的公共导航、单条件筛选、自定义链接与 tags 边界
- `.planning/phases/02-public-listing-and-navigation/02-SUMMARY.md` — Phase 2 的真实交付、验证结果和当前公共页行为
- `.planning/phases/02-public-listing-and-navigation/02-EXECUTION-NOTES.md` — Phase 2 收尾时记录的真实查询、种子数据与 dev 异常恢复事实
- `.planning/phases/01-foundation-and-content-model/01-CONTEXT.md` — 数据模型、About 来源、Markdown 原文存储、tags 建模等基础约束

### 原型与设计参考
- `prototypes/quiet-landscape-study/article-detail.html` — Phase 3 详情页主视觉和导航样式的首要参考
- `prototypes/quiet-landscape-study/` — 与详情页共用的整体 quiet-landscape-study 视觉语境

### 当前实现落点
- `frontend/app/page.tsx` — 当前首页公共页结构与详情入口来源
- `frontend/app/about/page.tsx` — 当前公共页外层结构与 quiet-landscape-study 落点参考
- `frontend/app/category/[slug]/page.tsx` — 分类页现有文章入口与公共页结构
- `frontend/app/archive/[year]/page.tsx` — 归档页现有文章入口与公共页结构
- `frontend/components/ArticleList.tsx` — 当前列表中的文章链接、元信息与 tags 展示方式
- `frontend/components/PublicNav.tsx` — 当前公共导航结构
- `frontend/components/SiteFooter.tsx` — 当前公共页底部结构
- `frontend/lib/api/posts.ts` — 当前前端 public posts API 封装
- `frontend/lib/api/client.ts` — 当前 SSR API 请求边界与错误策略
- `backend/src/main/java/com/cnscud/blog/service/publicapi/PublicPostService.java` — 当前文章列表查询、摘要规则、分类/tags 聚合逻辑
- `backend/src/main/java/com/cnscud/blog/controller/publicapi/PublicPostController.java` — 当前 public post 路由模式
- `backend/src/main/resources/db/schema.sql` — 当前 post / category / tag / relation 表结构合同
- `backend/src/main/resources/db/data.sql` — 当前最小可复现种子数据，可用于详情页验证

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/components/ArticleList.tsx` 已经提供文章标题、摘要、分类、tags 的公共展示方式，可作为详情页元信息与视觉语言的前置参考。
- `frontend/components/PublicNav.tsx` 与 `frontend/components/SiteFooter.tsx` 已形成公共页稳定骨架，详情页应继续复用，而不是做新壳层。
- `frontend/lib/api/client.ts` 已收紧 SSR fallback，详情页数据获取应延续同一错误语义。
- `backend/src/main/java/com/cnscud/blog/service/publicapi/PublicPostService.java` 已具备文章摘要、分类、tags 的聚合逻辑，可在此基础上扩展单篇文章详情查询与前后篇计算。
- `backend/src/main/resources/db/data.sql` 现有两篇真实文章和 About 配置，足够支撑详情页与前后篇最小验证。

### Established Patterns
- 当前 public API 命名都收敛在 `/api/public/*` 下；详情页查询应保持这一分组，而不是混入 admin API。
- 文章列表当前按发布时间倒序展示；上一篇/下一篇导航也应围绕同一时间顺序语义定义。
- 当前公共页已经统一采用 `public-page` / `public-page-main` / `public-page-footer` 外层结构；详情页应保持一致，避免公共页行为分叉。
- 当前数据库中的正文保存为 `markdown_content` 原文，不存在 HTML 落库前提；详情页渲染必须基于 Markdown 原文链路构建。

### Integration Points
- 新增前端详情页路由应接住现有列表中的文章链接，形成从首页/分类/归档到详情页的完整阅读闭环。
- 后端需要新增按 `slug` 查询单篇已发布文章的 public 接口，并计算上一篇/下一篇的最小元信息。
- Markdown 渲染链路需要落到 Next.js 前端详情页，而不是回写后端 HTML 字段。
- 阅读次数字段在 UI 层需要先占位并展示，但不应提前引入真实统计写库逻辑。

</code_context>

<specifics>
## Specific Ideas

- 详情页以 `article-detail.html` 为主参考，只做微调，不重新发明新的阅读结构。
- 正文前信息区明确保留：作者、描述、发布时间、阅读次数、分类、tags。
- 上一篇 / 下一篇沿用原型方案，不另做更强推荐感的模块。
- Markdown 渲染要满足技术博客常见内容，不止代码块和图片，还要补表格、任务列表和锚点标题。

</specifics>

<deferred>
## Deferred Ideas

- 文章阅读次数真实累加持久化 — 属于后续 metrics/admin phase，不在 Phase 3 提前实现
- 标签聚合页 — 继续 deferred，不在详情页阶段展开
- 搜索、评论、相关推荐等阅读增强能力 — 不属于当前 phase scope
- 更复杂的 Markdown 编辑或渲染扩展生态 — 属于后续编辑体验与增强范围

</deferred>

---

*Phase: 03-Article Detail Experience*
*Context gathered: 2026-05-11*
