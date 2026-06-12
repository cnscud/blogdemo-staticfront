# Phase 2: Public Listing And Navigation - Context

**Gathered:** 2026-05-10
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段只交付面向访客的公共首页与站点级导航能力：顶部导航栏、首页文章列表、分页、左侧分类统计、左侧年份归档，以及页脚中的版权/访问数/备案占位信息。它不实现文章详情阅读、后台管理页面、标签聚合页、富文本编辑器，也不扩展多条件复杂筛选。

</domain>

<decisions>
## Implementation Decisions

### 首页信息结构
- **D-01:** 首页采用“左侧栏 + 主列表”布局，而不是顶部筛选或纯单栏布局。
- **D-02:** 左侧栏优先展示“分类 + 年份归档”两类信息。
- **D-03:** 页脚首版至少包含：版权信息、站点访问数、备案占位。
- **D-04:** About 页面入口放在顶部导航，而不是左侧栏或仅放页脚。

### 文章列表规则
- **D-05:** 文章列表默认按发布时间倒序排列。
- **D-06:** 概述优先使用 `description`；若缺失，则回退到正文前 30 字。
- **D-07:** 分页首版采用“上一页 / 下一页”模式，不做页码列表或加载更多。

### 分类与归档交互
- **D-08:** 分类与年份筛选首版采用“单条件切换”，一次只按一个条件筛选，不做条件叠加。
- **D-09:** 分类与年份筛选使用独立路由表达，而不是查询参数。
- **D-10:** 年份归档在首版不仅展示数量，也可作为可点击筛选入口。

### 公共导航内容
- **D-11:** 顶部导航至少包含：首页、关于网站、自定义链接。
- **D-12:** 自定义链接首版默认新窗口打开。

### Inherited Decisions From Prior Phases
- **D-13:** About 页面来自普通文章中的一篇，不新增独立页面模型。
- **D-14:** 自定义链接来自站点配置，而不是写死前端。
- **D-15:** tags 在首版只展示，不做 tag 聚合页。
- **D-16:** 前后端分离架构不变，继续使用 Next.js + Spring Boot + MyBatis-Plus + MySQL。

### Claude's Discretion
- 左侧栏在移动端如何折叠、收起或下沉，由后续研究和 UI-SPEC 决定。
- 文章列表是否在卡片中附带作者/日期次信息，由后续 UI 设计合同决定，但不能改变“标题 + 概述 + 翻页”的主结构。
- 独立路由的具体命名形式（如 `/category/{slug}`、`/archive/{year}`）由后续规划确定。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 项目与需求基线
- `.planning/PROJECT.md` — 项目定位、技术约束、全局决策
- `.planning/REQUIREMENTS.md` — v1 需求与映射关系
- `.planning/ROADMAP.md` — Phase 2 目标、成功标准与计划入口
- `.planning/STATE.md` — 当前阶段状态与已完成基础工程事实

### 上一阶段交付与约束
- `.planning/phases/01-foundation-and-content-model/01-CONTEXT.md` — Phase 1 的已锁定实现决策
- `.planning/phases/01-foundation-and-content-model/01-UI-SPEC.md` — 现有后台基础 UI 约束
- `.planning/phases/01-foundation-and-content-model/01-FINAL-SUMMARY.md` — Phase 1 已交付基础工程总结
- `.planning/phases/01-foundation-and-content-model/01-RUNTIME-VERIFICATION.md` — 已验证运行事实
- `.planning/phases/01-foundation-and-content-model/01-REVIEWS.md` — 外部/手动评审留下的后续注意事项

### 原始需求来源
- `talk/complexblog.think.md` — 首页、分类、年份归档、分页、页脚访问数等原始需求来源

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- 前端已有 Next.js App Router 骨架，可在 `frontend/app/` 下继续扩展公共页面路由。
- 前端已有全局样式文件 `frontend/app/globals.css`，可作为公共站点首版样式落点。
- 后端已有 Spring Boot + MyBatis-Plus 工程基础与 MySQL schema，可直接扩展查询接口。
- 后端已有 `site_config`、`post`、`category`、`tag` 等基础表与实体，为首页展示所需数据提供来源。

### Established Patterns
- 认证相关 API 已使用 `/api/admin/auth/*` 命名；Phase 2 的公共接口应继续保持清晰分组，不和 admin API 混杂。
- 站点配置已经使用统一 `site_config` 模型，因此自定义链接和 About 引用应继续从这一模型读取。
- 数据库存储中已有 `description` 与 `markdown_content`，可直接支撑概述规则。

### Integration Points
- 前端将新增公共首页与公共导航，而不是继续只围绕 `/admin`。
- 后端需要提供文章列表、分类统计、年份归档、站点信息与访问数查询接口。
- About 页面入口在顶部导航，但详情页面本身不在本阶段实现范围内；因此此阶段更关注入口、路由和列表导航基础，而不是文章正文阅读页。

</code_context>

<specifics>
## Specific Ideas

- 首页采用“左侧导航信息 + 右侧文章列表”的博客经典布局，优先贴近你最初的站点草稿。
- 左侧只放分类和年份，不把 About、自定义链接再塞进左侧，避免首页信息竞争主焦点。
- 自定义链接放到顶部导航，且首版默认新窗口打开，更符合它们作为站外入口的定位。
- 筛选 URL 使用独立路由而不是 query 参数，有利于后续 SEO 和语义清晰。

</specifics>

<deferred>
## Deferred Ideas

- 标签聚合页 — 仍然 deferred，不在 Phase 2 内实现
- 文章详情阅读页 — 属于 Phase 3
- 后台文章管理与分类管理 UI — 属于后续 admin phase
- 富文本与 Markdown 双模式编辑体验 — 属于后续编辑器 phase
- 分类/年份复合筛选 — 首版不做条件叠加

</deferred>

---

*Phase: 02-public-listing-and-navigation*
*Context gathered: 2026-05-10*