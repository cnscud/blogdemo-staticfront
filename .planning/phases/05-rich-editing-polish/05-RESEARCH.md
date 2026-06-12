# Phase 5 Research: Rich Editing Polish

**Date:** 2026-05-17
**Phase:** 05-rich-editing-polish
**Status:** Ready for planning

## Research Goal

为 Phase 5 提供可直接进入 planning 的实现级 research，围绕以下已锁定前提：

- Cherry 作为正式主编辑器路线
- 源码 / 可视化切换优先依赖编辑器内切换能力
- Markdown 仍是持久化真源
- 前台只正式支持当前已验证的 Cherry 常用图片参数集合
- 本阶段优先级是稳定性：切换稳定、保存一致、不丢内容、图片参数不破坏正文布局

## Current Code Reality

### Formal editor path already exists
- `frontend/components/CherryMarkdownEditor.tsx`
  - 已正式接入 Cherry
  - 已接管 image 上传按钮，改走现有后台图片接口
  - 当前通过 `fileUpload` / `fileUploadMulti` 接入 `/api/admin/images`
- `frontend/app/admin/posts/shared.tsx`
  - 正式后台文章编辑页已经使用 `CherryMarkdownEditor`
  - 保存时通过 `markdownEditorRef.current?.getMarkdown()` 获取 Markdown 原文

### Experimental alternative still exists
- `frontend/components/MilkdownEditor.tsx`
- `frontend/components/MilkdownEditorClient.tsx`

Milkdown 当前只具备实验性质，没有形成正式编辑页、图片链路、前台参数兼容、保存一致性闭环。

### Image pipeline already closed
- Frontend API: `frontend/lib/api/adminImages.ts`
- Backend controller: `backend/src/main/java/com/cnscud/blog/controller/admin/AdminImageController.java`
- Backend service: `backend/src/main/java/com/cnscud/blog/service/admin/AdminImageService.java`

当前图片上传能力已经稳定返回：
- `url`: `/uploads/...`
- `markdown`: `![图片](/uploads/...)`

### Frontend rendering compatibility already started
- `frontend/components/MarkdownProse.tsx`
- `frontend/app/globals.css`
- `frontend/components/MarkdownProse.test.tsx`

当前已开始兼容 Cherry 常用图片参数，并补过布局约束与测试。

## Key Findings

### 1. Cherry should be formalized, not re-competed

**Finding:** Cherry 已经不是“候选编辑器”，而是已经进入正式后台主流程的实现事实。

**Evidence:**
- 正式编辑页直接依赖 Cherry：`frontend/app/admin/posts/shared.tsx`
- 图片上传、Markdown 保存、前台渲染兼容都已围绕 Cherry 建立闭环
- Milkdown 仍停留在实验态

**Planning implication:**
- Phase 5 不应再做“双正式编辑器并行”
- Planner 应把 Milkdown 视为实验遗留/备选代码，而不是正式产品路线的一部分
- 任务应围绕“固化 Cherry 主线”而不是“重新选型”组织

### 2. Largest stability risk is editor lifecycle, not feature breadth

**Finding:** 当前最大风险不是功能不够，而是 Cherry 实例生命周期与 React state 的边界还不够稳。

**Evidence:**
- `frontend/components/CherryMarkdownEditor.tsx` 当前在 `useEffect(..., [value])` 下初始化实例
- 这意味着只要 `value` 变化，就可能 destroy + re-create Cherry 实例
- 保存逻辑在 `shared.tsx` 中依赖 `getMarkdown()`，说明编辑器内部状态已经成为事实真源

**Likely failure modes:**
- 模式切换状态丢失
- 光标位置丢失
- 用户编辑中被异步回填覆盖
- 图片插入后被外部 value 回灌重置
- 编辑器显示内容、表单 state、最终保存内容三者短暂不一致

**Planning implication:**
- 应优先将 Cherry 实例改为“单次初始化”
- 后续内容更新尽量通过 `setValue()` 同步，而不是重建实例
- 要明确定义“谁是编辑真源”

### 3. Editor-internal mode switching is the correct boundary

**Finding:** 既然决策已锁定“优先依赖编辑器内切换”，后续计划不应再扩展页面级复杂双模式 UI。

**Planning implication:**
- 任务应该聚焦：
  - 让编辑器内切换可达、可理解、可恢复
  - 保证切换前后 Markdown 一致
- 不应新增复杂的页面级模式控制面板

### 4. Cherry image syntax must stay intentionally limited

**Finding:** Cherry 本身支持更多图片参数，但当前项目只应支持“已验证常用集”。

**Validated current subset:**
- 尺寸：`#370px`、`#75%`、`#370px #370px`
- 对齐：`#center`、`#left`、`#right`
- 浮动：`#float-left`、`#float-right`
- 外观：`#B`、`#S`、`#R`

**Non-goal for this phase:**
- 完整 Cherry 私有语法全集兼容
- 未验证参数的持续扩展
- 为前台渲染引入更复杂的 HTML 持久化或额外内容模型

**Planning implication:**
- Planner 应把“支持边界”写进任务和验收标准
- 对未承诺参数采用“安全降级、不破坏正文”的策略

### 5. Frontend image layout is a first-class stability concern

**Finding:** 前台图片渲染问题不是单独的 CSS 小问题，而是 Phase 5 成功标准的一部分。

**Why:**
- Cherry 图片参数最终要落到前台阅读链路里
- 如果布局溢出、浮动错位、移动端炸裂，就不满足“可视化编辑与 Markdown 一致”的目标

**Planning implication:**
- 前台渲染兼容和布局约束必须作为正式任务，而不是顺手补丁
- 需要明确移动端退化策略
- 需要把 float 图最大宽度、容器内收敛、caption 呈现放进验证清单

## Recommended Planning Direction

### Recommended phase narrative

Phase 5 should be framed as:

> 将 Cherry 固化为正式编辑器，稳住编辑器生命周期与保存一致性，并把当前已验证的 Cherry 图片参数闭环打磨到稳定可用。

### Recommended work packages

#### A. Formalize Cherry as primary editor
- 收口正式编辑页依赖到 Cherry
- 明确 Milkdown 不进入正式主链路
- 必要时把 Milkdown 相关内容降级为实验/后续清理对象

#### B. Stabilize editor lifecycle and save consistency
- 避免编辑器因外部 `value` 变化反复重建
- 明确 editor-internal value vs. form state 的职责边界
- 稳住加载已有文章、切换、保存、发布/草稿切换场景

#### C. Lock Cherry image parameter subset
- 只支持当前已验证的常用参数集
- 保持 Markdown 原文持久化不变
- 保证不支持的参数不会破坏前台阅读布局

#### D. Harden frontend rendering and layout constraints
- 前台 `MarkdownProse` + `globals.css` 收口
- 浮动图、百分比宽度、caption、移动端回退
- 确保所有图片都留在正文容器内

## Recommended Verification Targets

### Editor verification
- `/admin/posts/new` 中 Cherry 稳定挂载
- `/admin/posts/[id]` 载入已有 Markdown 后不丢内容
- 编辑器模式切换前后 Markdown 一致
- 保存后数据库仍保存 Markdown 原文

### Image verification
- image 按钮上传调用 `/api/admin/images`
- 插入 Markdown 链接，而不是 base64
- 常用 Cherry 图片参数前台能稳定渲染
- 未支持参数不会把正文区域打坏

### Stability verification
- 外部 state 更新不会频繁重建实例
- 编辑已有文章时不会因异步回填覆盖用户输入
- draft / publish 提交流程不丢内容

### Regression verification
- 普通 Markdown 图片仍正常显示
- 无 Cherry 参数的旧文章不受影响
- `/admin/images` 页面原有上传能力不回归

## Likely Files To Modify

### High-probability core files
- `frontend/components/CherryMarkdownEditor.tsx`
- `frontend/app/admin/posts/shared.tsx`
- `frontend/components/MarkdownProse.tsx`
- `frontend/app/globals.css`

### Verification / test files
- `frontend/components/MarkdownProse.test.tsx`

### Possible but non-primary
- `frontend/app/admin/editor-lab/*`
- `frontend/components/MilkdownEditor.tsx`
- `frontend/components/MilkdownEditorClient.tsx`

## Planner Guidance

- Do **not** plan a fresh editor evaluation matrix.
- Do **not** expand image syntax support beyond the validated subset unless explicitly required later.
- Do **not** change persistence away from Markdown.
- Prefer tasks that reduce lifecycle ambiguity and keep frontend rendering inside safe layout bounds.
- Treat frontend image layout as part of the phase’s correctness, not visual polish only.

---

**Research Outcome:** Phase 5 is ready for planning. The main unknowns are no longer product decisions, but execution order and task decomposition around Cherry stabilization, save consistency, and bounded image syntax compatibility.
