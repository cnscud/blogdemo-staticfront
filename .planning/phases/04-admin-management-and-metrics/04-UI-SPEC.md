---
phase: 4
slug: admin-management-and-metrics
status: draft
shadcn_initialized: false
preset: admin-editorial-console
created: 2026-05-12
---

# Phase 4 — UI Design Contract

> Visual and interaction contract for the admin management and metrics phase.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none |
| Preset | admin-editorial-console |
| Component library | none |
| Icon library | none |
| Font | system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif |

---

## Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon/text micro spacing |
| sm | 8px | Inline badges, table cell micro gaps |
| md | 16px | Standard form gaps, card padding units |
| lg | 24px | Section spacing, toolbar spacing |
| xl | 32px | Page interior spacing |
| 2xl | 48px | Major dashboard or editor section separation |
| 3xl | 64px | Large page rhythm on desktop |

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Body | 14-16px | 400 | 1.5-1.7 |
| Label | 12-14px | 500-600 | 1.4-1.5 |
| Heading | 18-24px | 600-700 | 1.2-1.3 |
| Display | 28-32px | 700 | 1.1-1.2 |

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | `#f8fafc` | Admin shell background |
| Secondary (30%) | `#ffffff` / `#f1f5f9` | Cards, table surfaces, editor panels |
| Accent (10%) | `#2563eb` | Primary admin actions, active navigation, focus states |
| Destructive | `#b42318` | Delete actions, destructive confirmations |

Accent reserved for: primary CTA, active tab/nav state, editor utility actions, focus-visible states.

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Primary CTA | 新建文章 |
| Empty state heading | 还没有文章 |
| Empty state body | 先新建一篇文章，或者从已有内容开始整理后台配置。 |
| Error state | 数据暂时无法加载，请稍后刷新重试。 |
| Destructive confirmation | 删除后不可恢复，确认继续吗？ |

---

## Page Contract

### Overall Admin Feel
- 后台界面应明显区别于前台 quiet-landscape-study 阅读氛围，转向更克制、清晰、信息密度更高的编辑后台。
- 视觉上采用“轻面板 + 清晰边界 + 低装饰”的管理台风格，而不是前台那种大幅情绪化 hero。
- 后台所有页面应共享稳定壳层：顶部条、左侧导航或侧向目录、主内容区。

### Required Admin Areas
Phase 4 至少要覆盖以下 UI 区域：
1. 文章列表页
2. 文章新建 / 编辑页
3. 站点配置页
4. 自定义链接管理页
5. 图片上传 / 选图面板或图片资源页

### Article List Contract
- 列表至少要展示：标题、更新时间/发布时间、分类、状态。
- 列表页不展示 tags，避免把管理台列表做成前台内容卡片。
- 草稿 / 已发布状态以标签或状态 pill 明确显示，但不在列表页做“一键切换状态”主交互。
- 列表页的主操作应是：进入编辑、删除、新建文章。
- 删除必须经过确认，不允许无确认直接删除。
- About 文章选择不出现在列表主操作里。

### Article Editor Contract
- 编辑页是 Phase 4 的核心操作面，应采用“主编辑区 + 侧栏设置区”或“分区卡片式”结构，但必须让作者一眼区分：
  - 正文 Markdown 编辑
  - 元信息编辑
  - 状态操作（保存草稿 / 发布）
- 草稿 / 发布决定放在编辑页里，而不是隐藏在其他设置里。
- 图片使用方式必须清晰：
  - 可打开上传功能
  - 可从已有图片中选择
  - 也允许直接粘贴图片链接
- 图片选择或上传后的插入反馈必须明确，不能让作者不清楚图片是否已成功可用。

### Site Settings Contract
- 站点配置页首版只需要清晰承载：
  - 站点名称
  - 站点描述
  - About 文章选择
  - 备案文案
- About 文章选择要明确展示当前已选项，且能看出它会影响 `/about` 页面。
- 站点配置页不承载自定义链接管理。

### Custom Links Management Contract
- 自定义链接管理是单独页面，不和站点基础配置混页。
- 每条链接至少要能编辑：名称、URL、排序、是否新窗口打开。
- 链接列表应支持明显的增删改入口；排序交互可以简单，但排序字段必须可控。

### Metrics Contract
- 统计部分首版只需清晰展示“简单累计”事实，不需要做复杂分析界面。
- 若后台显示统计数字，应强调这是当前累计值，而不是高级分析报表。
- 文章阅读数与站点访问数相关设置/展示不应挤占文章编辑主区。

---

## Interaction Contract

- 后台页面切换应优先稳定、直接，不追求复杂动效。
- 重要保存动作必须有明确反馈（保存成功 / 发布成功 / 删除成功）。
- 删除、覆盖、重新上传等不可逆动作必须二次确认。
- 登录态过期时，应平滑返回登录页，而不是把用户留在半可用后台页。
- 图片上传与选择流程必须能在 Markdown 写作场景中闭环，不允许“上传成功但不知道怎么用”。

---

## Form Contract

### Article Editor
Must include fields or controls for:
- 标题
- 描述
- 作者（若仍允许编辑）
- 分类选择
- tags
- Markdown 正文
- 保存草稿
- 发布

### Site Settings
Must include:
- siteName
- siteDescription
- aboutPostId selector
- filingText

### Link Management
Must include:
- label
- url
- sortOrder
- openInNewTab

---

## Layout Guidance

- 后台主内容宽度应服务于编辑效率，优先比前台详情页更实用，而不是更“设计感”。
- 列表页可采用全宽主内容区。
- 编辑页正文区域要足够宽，便于 Markdown 长文本编辑；侧栏信息不应压缩正文输入空间过度。
- 移动端不要求后台做到前台级精细体验，但至少要可访问、可完成关键操作。

---

## Error / Empty State Contract

- 文章列表为空时，给出清晰的“新建文章”导向。
- 配置项加载失败时，用后台统一错误卡片展示，不要掉回浏览器原始错误文本。
- 图片列表为空时，应明确提示作者先上传，而不是留空白区域。

---

## Component Guidance

### Reuse First
- 复用现有 `admin-shell`、`admin-shell-header`、`admin-shell-main` 作为后台基础壳层。
- 在 `frontend/app/globals.css` 已有 admin 区样式基础上扩展，而不是再起一套完全不同的 token。

### New Admin-Specific UI Expected
- article table / list rows
- status pills for draft / published
- editor toolbar / action cluster
- site settings form sections
- custom link row editor
- image picker / upload panel
- confirmation dialog or confirmation section pattern

Avoid mixing public-site visual language into admin CRUD surfaces.

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
