# Phase 5: Rich Editing Polish - Context

**Gathered:** 2026-05-17
**Status:** Ready for planning

<domain>
## Phase Boundary

本阶段只交付后台 Markdown 富文本写作体验的增强与收口：确定正式编辑器路线、完善编辑器内的源码/可视化切换、打磨图片插入与参数渲染闭环，并提升编辑与保存的一致性和稳定性。它不新增新的内容模型、不改变正文仍以 Markdown 原文保存的事实、不扩展到搜索/评论/多作者，也不把图片能力扩展成完整媒体管理产品。

</domain>

<decisions>
## Implementation Decisions

### 编辑器主路线
- **D-01:** Phase 5 以 Cherry 作为正式主编辑器路线，不再把 Milkdown 作为正式编辑页并行方案。
- **D-02:** Milkdown 只保留为实验/备选，不进入正式后台文章编辑主流程。

### 源码 / 可视化切换
- **D-03:** 源码模式与可视化模式优先依赖编辑器内切换能力，而不是额外强化页面级双模式入口。
- **D-04:** 本阶段重点不是做复杂双入口设计，而是保证切换后内容与保存结果稳定一致。

### 图片语法边界
- **D-05:** 图片仍通过现有后台图片上传接口进入站内 `/uploads/...` 链路，不改存储模型。
- **D-06:** 前台只正式支持当前已经落地并验证过的 Cherry 常用图片参数集合，不承诺无限扩展完整语法。
- **D-07:** 当前常用参数集合包括：尺寸（px / %）、居中、左右对齐、float-left / float-right、边框、阴影、圆角。
- **D-08:** 对于未进入“常用集”的 Cherry 图片参数，本阶段不继续扩 scope，只要不破坏正文阅读即可。

### 编辑体验收口优先级
- **D-09:** Phase 5 的 polish 优先级是稳定性优先，而不是继续扩更多格式能力。
- **D-10:** 稳定性具体指：编辑器切换稳定、保存结果一致、不会丢内容、图片参数不会破坏前台正文区域。
- **D-11:** 工具栏、图片体验、前台渲染都服务于“稳定闭环”，不是单独追求更强能力面。

### Inherited Decisions From Prior Phases
- **D-12:** 正文仍以 Markdown 原文保存，前台渲染链路基于 Markdown 展开，不引入 HTML 作为持久化真源。
- **D-13:** 图片上传继续复用 Phase 4 已有后台能力，不新建独立图片基础设施。
- **D-14:** Phase 5 只增强编辑体验，不回头改变 About、分类、统计、导入等已交付模型。

### Claude's Discretion
- 在不超出“当前常用参数集合”的前提下，前台样式约束、浮动图最大宽度、移动端回退策略、caption 呈现细节可由后续 research / planning 决定。
- 工具栏精简与按钮保留策略可由后续 planning 结合现有实现再收口，只要不违背 Cherry 正式化路线。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 项目与需求基线
- `.planning/PROJECT.md` — 项目定位、单作者博客边界、Markdown 原文存储事实、全局技术选型
- `.planning/REQUIREMENTS.md` — Phase 5 直接对应 `EDIT-02` 与 `EDIT-04`
- `.planning/ROADMAP.md` — Phase 5 目标、成功标准与两张计划拆分入口
- `.planning/STATE.md` — 当前项目状态仍停留在 Phase 4 baseline complete，需要与 Phase 5 实际进度对齐

### 前序阶段与当前已锁定事实
- `.planning/phases/04-admin-management-and-metrics/04-CONTEXT.md` — Phase 4 已锁定：继续以 Markdown 纯文本为真源、图片上传独立能力、富文本编辑器留给 Phase 5
- `.planning/phases/04-admin-management-and-metrics/04-SUMMARY.md` — Phase 4 已交付后台文章管理、图片上传、Markdown 编辑基线
- `.planning/phases/03-article-detail-experience/03-CONTEXT.md` — 详情页 Markdown 渲染边界、图片/代码块/表格等前台渲染既有事实
- `.planning/phases/02-public-listing-and-navigation/02-CONTEXT.md` — 公共视觉与导航约束，避免 Phase 5 误扩到前台新能力

### 当前实现落点
- `frontend/components/CherryMarkdownEditor.tsx` — 当前正式 Cherry 编辑器接入点与上传接管逻辑
- `frontend/app/admin/posts/shared.tsx` — 当前后台文章正式编辑页落点
- `frontend/app/admin/images/page.tsx` — 当前后台图片资源页
- `frontend/lib/api/adminImages.ts` — 前端图片上传 API 封装
- `backend/src/main/java/com/cnscud/blog/controller/admin/AdminImageController.java` — 后端图片上传接口
- `backend/src/main/java/com/cnscud/blog/service/admin/AdminImageService.java` — 后端图片上传落盘与返回 Markdown 逻辑
- `frontend/components/MarkdownProse.tsx` — 当前前台 Markdown / Cherry 图片参数兼容渲染入口
- `frontend/components/MarkdownProse.test.tsx` — 当前前台图片参数兼容测试入口
- `frontend/app/globals.css` — 当前 Markdown 正文、图片浮动与布局约束样式入口
- `frontend/components/MilkdownEditor.tsx` — Milkdown 备选实验入口
- `frontend/components/MilkdownEditorClient.tsx` — Milkdown 客户端实现入口

### 当前实验与参考实现
- `frontend/app/admin/editor-lab/` — 当前编辑器实验页落点，可作为 Phase 5 继续收口的实验环境
- `frontend/public/editor-lab/` — 当前本地 Cherry 静态资源与实验素材

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/components/CherryMarkdownEditor.tsx` 已经完成正式接入、焦点问题修复、工具栏收口和图片上传接管，是 Phase 5 的直接主实现基础。
- `frontend/lib/api/adminImages.ts` 与后端 `AdminImageController` / `AdminImageService` 已形成稳定图片上传链路，可继续复用，不必重做。
- `frontend/components/MarkdownProse.tsx` 已经具备 Cherry 图片常用参数的前台兼容基础，可在此范围内继续 polish。
- `frontend/app/admin/editor-lab/` 提供了实验落点，适合后续在不影响正式编辑页的情况下验证细节。

### Established Patterns
- 正文持久化真源仍是 Markdown 字符串，而不是编辑器内部 JSON / HTML。
- 正式后台编辑页已经围绕 `AdminPostEditorPage` + `CherryMarkdownEditor` 形成主流程，Phase 5 不应再并行出第二套正式编辑主链路。
- 图片能力已经确定为“上传后插入 Markdown 链接”，不是 base64 内嵌，也不是第三方图床。
- 前台渲染当前通过 `MarkdownProse` 收口，因此图片参数兼容必须落在这一层，而不是散落到详情页各处。

### Integration Points
- 正式编辑体验改动要落到 `frontend/app/admin/posts/shared.tsx` 与 `frontend/components/CherryMarkdownEditor.tsx`，不能只停留在实验页。
- 图片参数闭环依赖三处协同：Cherry 生成语法、Markdown 原文保存、前台 `MarkdownProse` 渲染约束。
- Phase 5 的计划应同时覆盖后台编辑页与前台渲染闭环验证，否则“可视化编辑 + Markdown 一致性”目标不成立。

</code_context>

<specifics>
## Specific Ideas

- 正式路线已经明确：Cherry 进入主流程，Milkdown 不再作为正式编辑页竞争者。
- 切换设计尽量隐藏在编辑器内部，避免再引入页面级复杂模式切换心智。
- 图片语法只锁当前常用集，目标是够用、稳定、闭环，而不是把 Cherry 所有参数都追齐。
- 视觉 polish 的首要标准不是“更炫”，而是图片、切换和保存不再破坏正文内容区域与阅读体验。

</specifics>

<deferred>
## Deferred Ideas

- 更完整的 Cherry 图片参数全集兼容（如更多不常用标记、复杂 auto 规则）—— 暂不纳入本 phase
- 把 Milkdown 再拉回正式选型竞争 —— 当前不再作为本 phase 的正式目标
- 页面级显式双模式控制面板 —— 当前不是主路线
- 继续扩展更多格式/组件能力 —— 稳定性之后再考虑

</deferred>

---

*Phase: 05-Rich Editing Polish*
*Context gathered: 2026-05-17*
