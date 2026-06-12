# Phase 4: Admin Management And Metrics - Context

**Gathered:** 2026-05-13
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段只交付后台文章管理、站点配置、分类管理、自定义链接管理、访问统计与 Markdown 纯文本编辑配套能力。目标是让作者可以在后台完成文章 CRUD、草稿/发布管理、About 文章选择、站点基础配置、分类维护、自定义链接维护，以及图片上传与插图辅助，并让站点访问数和文章阅读数按首版简单累计规则闭环。它不实现富文本编辑器，不实现复杂统计去重，不扩展搜索、评论或多作者协作。

</domain>

<decisions>
## Implementation Decisions

### 文章管理主流程
- **D-01:** Phase 4 的后台文章管理必须带草稿状态，而不是只有已发布文章。
- **D-02:** 草稿 / 已发布状态在文章编辑页里决定，而不是以列表页一键切换为主。
- **D-03:** 批量导入不是后台文章主流程的优先入口，不作为文章列表页的中心能力推进。

### About 与站点配置
- **D-04:** “选择一篇文章作为 About” 不放在文章列表主流程里，而是归到站点配置。
- **D-05:** 站点配置页首版至少包含：站点名称、站点描述、About 文章选择、备案文案。

### 自定义链接管理
- **D-06:** 自定义链接管理不和站点基础配置页混在一起，而是单独页面 / 单独管理面。

### 访问统计与阅读计数
- **D-07:** 站点访问数和文章阅读数首版按简单累计规则实现。
- **D-08:** 首版不做会话去重或时间窗口去重，访问即累计。
- **D-09:** 文章阅读数首版优先保存到 `post.view_count` 字段。
- **D-10:** 站点访问数首版优先保存到 `site_config.site_visit_count` 字段。
- **D-11:** `site_visit_count` 首版统计所有公开页面成功响应后的访问：首页、分类页、归档页、About 页和文章详情页；后台页不计入。

### Markdown 纯文本编辑与图片
- **D-12:** Phase 4 继续以 Markdown 纯文本编辑为主，不引入富文本编辑器。
- **D-13:** 图片能力需要有单独的图片上传功能，而不是只给一个裸接口。
- **D-14:** 编辑器里需要支持两种图片使用方式：选择已上传图片，或直接粘贴图片链接。
- **D-15:** 图片上传后首版同时支持站内相对路径与绝对路径；上传流程默认可以返回可直接插入 Markdown 的路径，手工粘贴绝对路径也允许存在。
- **D-16:** 图片上传首版允许产生孤儿文件，不要求自动清理；如后续需要清理能力，可在后台以独立资源管理方式补充，不在本阶段阻塞主流程。

### 配置与分类联动规则
- **D-17:** 如果当前被选为 About 的文章后来被删除或改回草稿，首版允许配置失效；前台 `/about` 降级为空态，后台配置页应明确显示当前 About 引用已失效。
- **D-18:** 如果某个分类仍被文章引用，首版删除分类时自动解除与文章的关联，而不是禁止删除或级联删除文章。

### Inherited Decisions From Prior Phases
- **D-19:** About 页面依然来自普通文章中的一篇，不新增独立页面模型。
- **D-20:** 文章详情页与列表页都已落下 tags 展示能力，后台文章编辑时需要与这一前台展示事实保持一致。
- **D-21:** 前后端分离架构维持不变，继续使用 Next.js + Spring Boot + MyBatis-Plus + MySQL。
- **D-22:** 阅读次数在 Phase 3 只是展示占位；真实累计逻辑从本阶段开始闭环。
পreplace_all=false}
### Claude's Discretion
- 后台文章列表页的筛选项、排序细节和列宽权重可由后续研究和规划决定，只要不改变“列表 / 编辑 / 删除 / 新建”的主流程。
- 图片上传后的文件路径命名策略、图片选择器具体 UI 形式，可由后续研究与规划决定，但不能偏离“独立上传 + 编辑器可选图或贴链接”的方向。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 项目与需求基线
- `.planning/PROJECT.md` — 项目定位、单作者博客边界、全局技术选型与 About / links / Markdown 原文事实
- `.planning/REQUIREMENTS.md` — Phase 4 直接对应 `SITE-04`、`POST-02`、`AUTH-03`、`AUTH-04`、`ADMIN-*`、`EDIT-01`、`EDIT-03`、`CMGT-*`、`DATA-03` 至 `DATA-07`
- `.planning/ROADMAP.md` — Phase 4 的目标、成功标准与四张计划拆分入口
- `.planning/STATE.md` — 当前项目状态，Phase 3 已完成并已通过运行验证

### 前序阶段与当前事实
- `.planning/phases/01-foundation-and-content-model/01-CONTEXT.md` — 数据模型、认证基础、Markdown 原文存储与 About 来源的基础约束
- `.planning/phases/02-public-listing-and-navigation/02-CONTEXT.md` — 自定义链接、About 导航入口、公共站点信息的已锁定事实
- `.planning/phases/03-article-detail-experience/03-CONTEXT.md` — 详情页、tags 展示和阅读行为的当前前台事实
- `.planning/phases/03-article-detail-experience/03-SUMMARY.md` — Phase 3 已交付详情页、Markdown 渲染、测试文章与运行验证结果
- `.planning/phases/03-article-detail-experience/03-UAT.md` — Phase 3 已通过的用户验收结果

### 当前实现落点
- `frontend/app/admin/login/page.tsx` — 当前后台登录页落点
- `frontend/app/admin/page.tsx` — 当前后台首页壳层落点
- `frontend/app/globals.css` — 现有 admin / public 共用样式入口
- `frontend/lib/api/auth.ts` — 当前后台认证 API 封装
- `backend/src/main/java/com/cnscud/blog/controller/AdminAuthController.java` — 现有后台认证接口
- `backend/src/main/java/com/cnscud/blog/controller/ImportController.java` — 当前导入相关接口落点，可作为 Phase 4 是否复用的参考
- `backend/src/main/java/com/cnscud/blog/security/*` — 后台鉴权与 session 现有模式
- `backend/src/main/resources/db/schema.sql` — 现有 post / category / tag / site_config / relation 表结构与后续 metrics 相关表位
- `backend/src/main/resources/db/data.sql` — 当前站点配置与种子文章数据，可作为后台管理的首轮验证数据基础

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- 现有 `frontend/app/admin/login/page.tsx` 与 `frontend/app/admin/page.tsx` 已经提供了最小后台壳层，可在此基础上扩展后台导航与内容区。
- `frontend/lib/api/auth.ts` 已有后台登录相关 API 封装，后续后台页面可以沿用同一认证路径。
- `backend/src/main/java/com/cnscud/blog/controller/ImportController.java` 表明导入能力已有早期落点，可用于评估是否复用而不是从零新建。
- 现有 `site_config`、`post`、`category`、`tag` 与关系表已经能支撑站点配置、About 选择、分类管理和统计字段扩展。

### Established Patterns
- 当前前台 public API 已稳定使用 `/api/public/*`；Phase 4 的后台管理接口应继续与其分离，归到明确的 admin 路由组中。
- 认证模式已是单管理员 + Session，Phase 4 的后台管理功能应直接复用，不另起认证范式。
- 前台已经在列表与详情页展示 tags、About、阅读行为，因此后台编辑 / 配置能力需要与这些前台显示事实保持一致。
- Markdown 原文已经作为正文真源落库，后台编辑页应继续围绕 Markdown 文本编辑，而不是提前引入富文本格式转换。

### Integration Points
- 后台文章编辑能力要直接连到当前 `post` 数据模型，并影响前台列表 / 详情的展示结果。
- About 文章选择需要写回 `site_config.about_post_id`，并影响 `/about` 页面。
- 自定义链接管理需要更新 `site_config.custom_links_json`，并影响公共导航。
- 站点访问数和文章阅读数要与前台访问链路闭环，不能只做后台静态展示。
- 图片上传要服务于 Markdown 编辑，不是孤立文件接口。

</code_context>

<specifics>
## Specific Ideas

- 后台文章列表页保持“管理台”心智，而不是再做成前台阅读视图变体。
- About 选择从站点配置切入，比从文章列表里“顺手选一篇”更符合信息归属。
- 自定义链接单独页面，有助于后续扩展排序、开新窗口、可见性等管理能力，而不挤爆站点配置页。
- 图片上传能力需要真正帮助 Markdown 写作：能上传、能选图、也能粘贴链接。

</specifics>

<deferred>
## Deferred Ideas

- 富文本编辑器与 Markdown 双模式切换 — 继续留给 Phase 5
- 统计去重、会话去重、近实时聚合等高级统计策略 — 不在本阶段展开
- 搜索、评论、多作者协作 — 仍不属于当前项目范围
- 自定义链接是否支持更多站点级展示逻辑（例如分组、图标） — 当前未锁定，后续如有需要再开新 scope

</deferred>

---

*Phase: 04-Admin Management And Metrics*
*Context gathered: 2026-05-13*
