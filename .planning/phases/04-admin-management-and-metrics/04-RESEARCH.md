# Phase 4 Research — Admin Management And Metrics

## Goal

在进入 Phase 4 planning 前，明确后台文章管理、站点配置、自定义链接管理、访问统计、Markdown 编辑和图片上传的实现边界、可复用落点与风险点。

## Current Codebase Facts

### Frontend
- 当前后台只有两个前端落点：
  - `frontend/app/admin/login/page.tsx`
  - `frontend/app/admin/page.tsx`
- `frontend/app/admin/page.tsx` 只是一个最小后台壳层，已具备登录态检查与退出登录入口，但还没有后台信息架构。
- 当前 admin 样式已在 `frontend/app/globals.css` 中存在：
  - `admin-shell`
  - `admin-shell-header`
  - `admin-shell-main`
- 这说明 Phase 4 不需要从零起后台壳层，但需要在现有简陋后台壳上扩展出真正的管理台布局。

### Backend
- 现有后台认证已经可用：
  - `/api/admin/auth/login`
  - `/api/admin/auth/me`
  - `/api/admin/auth/logout`
- `SecurityConfig` 已明确 `/api/admin/**` 需要认证，说明 Phase 4 的后台 CRUD API 可直接挂在 `/api/admin/*` 下。
- 当前存在一个早期导入接口：
  - `backend/src/main/java/com/cnscud/blog/controller/ImportController.java`
  - 但它目前只是根据前端传入数据做冲突判断和 payload 组装，并没有形成完整“落库导入 + 后台工作流”能力。
- 当前数据库已具备：
  - `post`
  - `category`
  - `tag`
  - `post_category`
  - `post_tag`
  - `site_config`
- 目前尚未看到专门的 `view_count` / `site_visit_count` 独立表结构或字段，Phase 4 需要决定是：
  - 扩字段
  - 还是单独建统计表

## Product / Scope Decisions Already Locked

From `04-CONTEXT.md`:
- 后台文章管理必须带草稿状态
- 草稿 / 已发布状态在编辑页里决定
- 批量导入不是文章列表主流程优先项
- About 文章选择放到站点配置页
- 站点配置页首版只要求：站点名称、站点描述、About 文章选择、备案文案
- 自定义链接管理单独成页
- 访问统计首版按简单累计，不做去重
- 图片能力需要独立上传功能，编辑器里可选图或贴图片链接
- 编辑仍以 Markdown 纯文本为主，富文本留到 Phase 5

## Recommended Technical Direction

### 1. Admin article management

最稳路线：
- 文章列表页与编辑页分开，不做同屏双栏“列表 + 编辑器”产品形态
- 后端新增一组 `/api/admin/posts/*`：
  - 列表
  - 详情
  - 创建
  - 更新
  - 删除
- 草稿 / 已发布建议通过一个明确字段建模，而不是继续只依赖 `published_at is null / not null` 的隐含语义。若短期不想扩 schema，也至少在 service 层把这层语义明确包装成状态字段返回给前端。

### 2. Site settings and About selection

建议新增 `/api/admin/site-config` 系列接口，承载：
- siteName
- siteDescription
- aboutPostId
- filingText

原因：
- About 文章选择本质上是站点配置，不属于文章表操作
- 这也和当前前台 `/about` 已依赖 `site_config.about_post_id` 的事实保持一致

### 3. Custom links management

因为 `site_config.custom_links_json` 已经存在，Phase 4 首版无需单独建新表，也可以先沿用 JSON 存储。

推荐做法：
- 后台单独页面管理整个 links 列表
- 后端提供读 / 写整个 links 数组的 admin API
- 每项至少包含：
  - label
  - url
  - sortOrder
  - openInNewTab

这样实现成本低，且和现有前台 public nav 数据来源一致。

### 4. Metrics implementation

需求要求：
- 站点访问数闭环
- 文章阅读数闭环
- 首版简单累计，不去重

推荐方向：
- 如果当前 schema 没有统计字段，Phase 4 应明确新增字段或专门统计表
- 由于需求只是简单累计，**优先选字段级累加** 比单独统计事件表更合适

优先建议：
- 在 `post` 上增加 `view_count`
- 在 `site_config` 或单独的简单 stats 表中存 `site_visit_count`

这样能最小成本闭环前台展示与后台可见值。

### 5. Markdown editor + image flow

Phase 4 不是富文本 phase，所以最稳实现是：
- 编辑页用标准 textarea / code-style textarea 做 Markdown 纯文本输入
- 图片辅助功能拆成两个能力：
  1. 上传图片
  2. 选择已上传图片 / 粘贴链接

建议不要把“选图插入”做成复杂模态工作站，首版可以是：
- 上传成功后返回 URL 或 Markdown 片段
- 图片资源页列出已有图片，提供“复制 Markdown”或“插入链接”动作

### 6. File upload design considerations

Phase 4 对图片上传的真实风险点有三个：
- 文件大小与扩展名校验
- 存储路径组织
- 前台访问路径是否稳定

结合项目此前约束，“本地图片上传”首版最自然的是：
- 存到项目配置的静态目录或 media 目录
- 返回稳定 URL
- 编辑器中使用 Markdown image 语法引用

需要在 planning 里明确：
- 路径规则（按日期 / 按文章 / 扁平目录）
- 是否允许重名覆盖
- 删除文章时是否不立即删除图片（通常首版不要级联删文件）

## Risks / Planning Notes

### Risk 1 — Batch import scope creep
虽然 `ImportController` 已存在，但你已经明确“批量导入不是文章列表主流程优先项”。这意味着 planner 不能因为看到现成接口就把 Phase 4 文章管理过度绑到导入流程上。

### Risk 2 — Stats writes on public traffic
站点访问数和阅读数会在 public 页面访问路径上写库。首版虽然简单累计，但 planner 需要注意：
- 写入频率
- 更新位置（首页、详情页）
- 不要因为同步写库把详情页渲染链路搞得过重

### Risk 3 — Site config page overloading
你已经把站点配置页范围收得很清楚。如果 planning 把 custom links、统计、其他站点设置都塞进去，页面会变得过重，且偏离已锁定决策。

### Risk 4 — Test isolation debt still exists in backend test strategy
虽然 Phase 3 已把测试库从开发库分离，但 backend integration 测试仍不是 Testcontainers 级别的完全隔离。Phase 4 若新增更多 admin CRUD / file upload / stats 测试，最好继续沿 test profile 独立库策略，避免回写共享开发数据。

## Planning Implications

Phase 4 很适合拆成 4 张计划，且与你 Roadmap 中的拆分一致：

### 04-01 — Admin posts CRUD + About selection handoff
- admin post list/detail/create/update/delete
- draft/published state
- editor page shell
- About 文章选择接到站点配置，不直接塞进文章列表主流程

### 04-02 — Categories + custom links config
- category management CRUD
- editor 中分类选择 / 允许快速创建
- custom links 单独管理页 + site_config.custom_links_json 更新

### 04-03 — Metrics + image upload
- site visit count
- post view count
- local image upload
- image resource picker/list

### 04-04 — Markdown editor workflow + import follow-through
- 完整 Markdown 编辑流程
- 图片链接插入辅助
- 若要延续现有 import 能力，这一张再接，而不是挤进 04-01

## Recommendation To Planner

优先把文章管理主流程、站点配置和统计写库闭环拆清楚，再考虑导入收尾。不要让 Phase 4 同时变成“后台全功能平台 + 富文本编辑器 phase”；编辑器仍然以 Markdown 纯文本为主，富文本明确留给 Phase 5。
