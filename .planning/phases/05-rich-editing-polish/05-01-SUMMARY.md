---
phase: "05-rich-editing-polish"
plan: "01"
status: complete
files_changed:
  - frontend/components/CherryMarkdownEditor.tsx
  - frontend/components/CherryMarkdownEditor.test.tsx
  - frontend/app/admin/posts/shared.tsx
verification:
  - npm --prefix frontend test -- CherryMarkdownEditor.test.tsx MarkdownProse.test.tsx
  - cd frontend && npx tsc --noEmit
  - npm --prefix frontend run build -- --no-lint
---

# 05-01 Summary

## What changed
- 将 `CherryMarkdownEditor` 收口为单次初始化的正式编辑器包装层，不再因 `value` 变化反复销毁重建实例。
- 保留并延续现有 Cherry 图片上传接管逻辑，仍通过 `/api/admin/images` 返回站内 Markdown 图片链接。
- 为编辑器增加 `onChange` 回调，让正式后台文章编辑页可以实时同步当前 Markdown，而不是只在提交时依赖 ref 读取。
- 更新 `AdminPostEditorPage`，将表单中的 `markdownContent` 与 Cherry 当前内容保持一致，降低异步回填、切换和保存时内容不一致的风险。
- 新增 `CherryMarkdownEditor.test.tsx` 回归测试，覆盖：
  - 只初始化一次，不因 prop 变化重建实例
  - `getMarkdown()` 可读到编辑器实时内容
  - 图片上传回调仍连接既有后台图片接口

## Result
- Cherry 已进一步固化为正式后台主编辑器路径。
- 编辑器生命周期与外部 state 同步边界更加稳定。
- 正式文章编辑页在保存时更接近“编辑器所见即提交所得”的一致性目标。

## Verification
- `npm --prefix frontend test -- CherryMarkdownEditor.test.tsx MarkdownProse.test.tsx`
- `cd frontend && npx tsc --noEmit`
- `npm --prefix frontend run build -- --no-lint`

All passed.
