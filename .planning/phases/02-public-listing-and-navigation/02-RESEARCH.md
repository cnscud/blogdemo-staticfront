# Phase 2: Public Listing And Navigation - Research

**Date:** 2026-05-11
**Phase:** 02 - Public Listing And Navigation
**Status:** Complete

## Research Objective

回答 Phase 2 在正式规划前最关键的问题：如何在当前已跑通的基础工程上，以最小复杂度实现面向访客的首页、分类统计、年份归档、分页和站点导航，并让公共页面的视觉风格与当前已经确认的 `quiet-landscape-study` 保持一致。

## Locked Inputs From Context

- 首页采用左侧栏 + 主列表布局
- 左侧栏优先展示分类和年份归档
- 顶部导航至少包含：首页、关于网站、自定义链接
- 页脚首版包含版权、访问数、备案占位
- 文章列表默认按发布时间倒序
- 摘要优先使用 `description`，否则取正文前 30 字
- 分页采用上一页 / 下一页
- 分类与年份筛选首版单条件切换，不做条件叠加
- 分类与年份筛选使用独立路由
- 自定义链接默认新窗口打开
- 风格上可继承 `prototypes/quiet-landscape-study/` 的青黛山岚视觉语言

## Implementation Research

### 1. Public Route Structure

**Recommended frontend routes**
- `/` — 首页默认文章列表
- `/category/[slug]` — 分类筛选后的列表页
- `/archive/[year]` — 年份归档筛选后的列表页
- About 入口可先链接到未来详情页目标路由或占位链接，不在本阶段展开正文页

**Why**
- 独立路由与 discuss-phase 决策一致，后续 SEO 也更清晰
- 单条件切换天然适合独立路由实现，避免 query 参数与叠加过滤逻辑过早复杂化

**Planner implication**
- Phase 2 计划应明确把首页、分类页、归档页当成同一类“列表变体页面”处理
- 不应为三种页面各自发明完全不同的组件树

### 2. Backend API Shape

**Recommended backend API groups**
- `GET /api/public/site`
  - 返回站点名、站点描述、自定义链接、访问数、备案占位、About 引用信息
- `GET /api/public/posts`
  - 首页文章列表 + 分页
- `GET /api/public/categories`
  - 分类及文章数
- `GET /api/public/archives`
  - 按年份聚合的文章数
- `GET /api/public/categories/{slug}/posts`
  - 分类筛选列表
- `GET /api/public/archives/{year}/posts`
  - 年份筛选列表

**Why**
- 这样能保持 public API 和 admin API 分组清晰
- 首页渲染所需数据来源明确，不与后台 auth 路径混淆
- 分类统计和归档统计作为独立查询更清楚，也便于前端 sidebar 独立加载/缓存

**Planner implication**
- 不要把所有首页数据塞进单一超大接口；至少把站点信息、列表、聚合统计三个职责分清

### 3. Data Query Strategy

**List query**
- 主列表按 `published_at desc`
- 每页固定 15 篇
- 仅查询已发布内容（Phase 1 已经假设首版只有“已发布”文章）

**Category stats**
- 通过 `post` + `post_category` + `category` 聚合 count
- 统计应只基于可展示文章

**Archive stats**
- 按 `YEAR(published_at)` 聚合 count
- 返回年份倒序列表

**Summary fallback**
- 后端可直接返回 `summary` 字段（优先 `description`，否则正文前 30 字的纯文本抽取）
- 不建议把“正文截取”完全丢给前端做，避免不同页面计算不一致

**Planner implication**
- 最好在后端统一首页 item DTO，而不是让前端自己拼文章概述和元信息

### 4. Visual Direction Research

**Recommended visual baseline**
- 使用 `prototypes/quiet-landscape-study/` 作为当前默认视觉参考
- 特别继承其：
  - 背景色系：青黛 / 山岚 / 清润
  - 轻边框、轻阴影、低饱和强调色
  - hero 区有情绪，正文区恢复克制
  - 列表容器像“内容卡片”而不是 dashboard 模块

**Why**
- 这版已经比最初原型更接近你明确表达的气质偏好
- 可直接作为后续 Phase 2 实现时的视觉默认参考，无需再从蓝白后台式配色出发

**Planner implication**
- Phase 2 的前端实现计划里应明确引用 `prototypes/quiet-landscape-study/` 作为视觉实现参考，而不只是 `02-UI-SPEC.md`

### 5. About Entry Handling

**Current constraint**
- About 页面来自一篇普通文章
- 但文章详情页本身属于 Phase 3

**Recommended handling in Phase 2**
- 顶部导航保留 About 入口
- 代码层为未来详情页路由预留跳转路径
- 若 Phase 2 内不实现详情正文，可让 About 入口先走预留路由结构或未来链接约定，不在本阶段展开正文实现

**Planner implication**
- Phase 2 计划里应避免“为了 About 入口而提前实现完整详情页”

### 6. Footer Handling

**Recommended footer data shape**
- copyrightText
- totalVisitCount
- filingText / filingPlaceholder

**Why**
- 这些都属于 `site_config` 或聚合统计的一部分，没必要拆得太早

**Planner implication**
- 页脚可以在 Phase 2 作为一个单独小组件/版块实现，但不需要独立复杂数据模型

## Risks And Pitfalls

### High Risk
- **把分类页、归档页做成完全不同页面**：会导致重复组件和重复查询逻辑
- **为了 About 提前做详情页**：会把 Phase 3 内容提前拉进来
- **前端自己做摘要截断规则**：容易与后端或其他页面出现不一致

### Medium Risk
- **首页过度 dashboard 化**：会破坏你已经确认的内容型博客气质
- **把自定义链接放到过重的卡片里**：会分散首页主阅读路径
- **移动端左侧栏下沉方式处理不好**：会让分类和年份变成冗余噪音

### Visual Risk
- **回退到蓝白后台式配色**：会偏离 `quiet-landscape-study` 已确认的更成熟方向
- **强调色使用过多**：会破坏素雅、平静、克制的整体气质

## Recommended Planning Focus

Planner 应优先围绕以下 4 个落点拆 Phase 2：

1. **公共数据查询层**
   - site info
   - post list
   - category stats
   - archive stats

2. **公共页面路由层**
   - home
   - category listing
   - archive listing

3. **公共页面组件层**
   - top nav
   - sidebar
   - article list
   - pagination
   - footer

4. **视觉实现收口**
   - 用 `quiet-landscape-study` 的色板、卡片语言、hero 气质落实页面样式

## Strong Recommendations

- 继续保持 public 和 admin API 分组分明
- 首页列表项的概述逻辑在后端统一输出
- 使用独立路由表达分类与年份筛选
- 视觉默认参考 `prototypes/quiet-landscape-study/`
- Phase 2 不提前实现文章详情页
- Phase 2 不做复合筛选

## Research Conclusion

Phase 2 最好的实现方式不是“把首页堆满功能”，而是交付一个清晰、安静、内容优先的公共入口：
- 访客能进入首页
- 能看见站点导航
- 能按分类或年份找到文章
- 能按分页继续浏览
- 页面视觉上贴近 `quiet-landscape-study` 已确认的气质

只要 planner 围绕这几个目标拆任务，Phase 2 就能在不扩边界的前提下顺利落地。