---
phase: "05-rich-editing-polish"
plan: "02"
status: complete
files_changed:
  - frontend/components/MarkdownProse.tsx
  - frontend/components/MarkdownProse.test.tsx
  - frontend/app/globals.css
verification:
  - npm --prefix frontend test -- MarkdownProse.test.tsx
  - cd frontend && npx tsc --noEmit
  - npm --prefix frontend run build -- --no-lint
note: "This plan's code work had already been completed and validated during the direct main-session implementation before summary backfill."
---

# 05-02 Summary

## What changed
- 在前台 `MarkdownProse` 中补齐并收口了当前已验证的 Cherry 图片参数子集解析。
- 当前正式支持的子集包括：
  - 尺寸：`#370px`、`#75%`、`#370px #370px`
  - 对齐：`#center`、`#left`、`#right`
  - 浮动：`#float-left`、`#float-right`
  - 外观：`#B`、`#S`、`#R`
- 对未进入当前支持范围的 Cherry 图片参数保持安全降级，不扩展到完整私有语法全集。
- 在 `globals.css` 中补充了正文图片布局约束，保证：
  - 图片不会轻易飘出正文内容区域
  - 浮动图片在正文内收敛显示
  - 移动端自动回退为更稳妥的块级显示
- 新增并扩展了 `MarkdownProse.test.tsx`，覆盖：
  - query 参数尺寸
  - Cherry 常用参数子集
  - 百分比宽度与对齐
  - `float-left` / `float-right`

## Result
- 前台对当前常用 Cherry 图片语法已经形成稳定闭环。
- 图片参数渲染保持“有限但可靠”的边界，不继续无节制扩 scope。
- 正文区域图片布局比之前更稳，减少了宽图和浮动图溢出的风险。

## Verification
- `npm --prefix frontend test -- MarkdownProse.test.tsx`
- `cd frontend && npx tsc --noEmit`
- `npm --prefix frontend run build -- --no-lint`

All passed.
