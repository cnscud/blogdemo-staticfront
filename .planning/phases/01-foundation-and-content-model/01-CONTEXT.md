# Phase 1: Foundation And Content Model - Context

**Gathered:** 2026-05-10
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段只交付 Phase 1 的基础能力：建立前后端分离项目骨架、Spring Boot + MyBatis-Plus 后端基础、MySQL 核心数据模型、`/admin` 后台认证入口，以及 Markdown 文章原文存储和批量导入的基础约束。它不实现完整前台展示、后台文章管理界面或富文本体验，只锁定这些能力后续实现所依赖的底层结构。

</domain>

<decisions>
## Implementation Decisions

### 数据模型切分
- **D-01:** tags 使用独立标签表建模，而不是文章内字符串或 JSON 数组。
- **D-02:** 站点级配置统一存入一个 site config / site settings 表，而不是拆成多张站点配置表。
- **D-03:** About 页面不是单独页面实体，而是从普通文章中选择一篇作为 About 页面。

### Session 落地方式
- **D-04:** Phase 1 的 Session 先采用服务端内存方案，不在首版基础阶段引入数据库持久化或 Redis。
- **D-05:** 后台认证延续项目既定方向：单管理员账号 + Session。

### 导入映射规则
- **D-06:** 批量导入时默认以 Markdown 文件名生成 slug。
- **D-07:** 若导入时 slug 或标题冲突，则跳过冲突项并给出提示结果。
- **D-08:** 若 frontmatter 缺少关键字段，允许导入，并自动补占位值。
- **D-09:** 导入后的文章正文仍以 Markdown 原文存储，不在导入阶段转存 HTML。

### 文件与工程布局
- **D-10:** 仓库采用 `frontend + backend` 顶层目录结构，而不是 apps monorepo 或后端根仓模式。
- **D-11:** 后台管理入口使用独立 `/admin` 路径。
- **D-12:** 本地上传图片按文章目录组织，但目录键按文章 ID 而不是 slug。

### Claude's Discretion
- 占位值的具体格式（例如缺 title/date 时如何命名）由后续研究与规划决定，但必须满足“允许导入且可后续修正”的原则。
- 统一站点配置表的字段设计（站点名、描述、About 文章 ID、自定义链接序列化方式）由后续规划确定，但必须承载站点级配置项。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 项目与需求基线
- `.planning/PROJECT.md` — 项目定位、技术约束、已锁定的全局决策
- `.planning/REQUIREMENTS.md` — 当前 v1 需求、Phase 映射与边界
- `.planning/ROADMAP.md` — Phase 1 的目标、成功标准与计划拆分入口
- `.planning/STATE.md` — 当前项目状态与已记录的关键决策

### 原始需求来源
- `talk/complexblog.think.md` — 最初的博客需求草稿、页面范围和 Markdown/frontmatter 约定

### 技术方向参考
- `.planning/research/STACK.md` — 当前确认的技术方向：Next.js + Spring Boot + MyBatis-Plus + MySQL

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- 当前仓库没有可复用业务代码、组件或基础设施实现；Phase 1 需要从零建立前后端骨架。

### Established Patterns
- 当前唯一已建立的是规划模式：需求、路线图和技术方向已经在 `.planning/` 中明确。
- 仓库尚无现成前端或后端目录，因此后续目录结构本身就是本阶段需要锁定的实现决策之一。

### Integration Points
- 新代码将围绕未来的 `frontend/` 与 `backend/` 顶层目录组织。
- 后端需要围绕 MySQL、Session 认证、导入能力和站点配置表建立基础模型。
- 前端后续会消费 `/admin` 后台入口和后端 API，但不属于本阶段完整交付范围。

</code_context>

<specifics>
## Specific Ideas

- About 页面来自一篇普通文章，并且该文章仍保留在普通文章列表中。
- tags 首版会在列表页和详情页都展示，因此尽管聚合页不在本阶段，实现上仍应避免把 tags 做成一次性字符串字段。
- 自定义链接作为站点配置项存在，且至少要支持名称、URL、排序。
- 图片本地上传虽属于后续管理能力，但目录策略已先锁定为“按文章 ID 建目录”。

</specifics>

<deferred>
## Deferred Ideas

- 标签聚合页 — 属于后续体验增强，不在 Phase 1 范围
- 全文搜索 — 已记录在 v2 Requirements
- 草稿/发布工作流 — 已记录在 v2 Requirements
- 富文本双模式完整体验 — 由后续 Phase 5 处理

</deferred>

---

*Phase: 1-Foundation And Content Model*
*Context gathered: 2026-05-10*