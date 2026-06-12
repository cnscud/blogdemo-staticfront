---
status: complete
phase: 05-rich-editing-polish
source: 05-01-SUMMARY.md, 05-02-SUMMARY.md
started: 2026-05-18T00:10:00+08:00
updated: 2026-05-18T00:15:00+08:00
---

## Current Test

[testing complete]

## Tests

### 1. Cherry 编辑器输入与保存一致性
expected: 打开 /admin/posts/new 后，在 Cherry 编辑器里输入普通 Markdown 内容，编辑区不应不断冒出 HTML 字符串；点击“转为草稿”或“发布文章”后，页面应正常提交，且保存内容与编辑器中看到的一致。
result: pass

### 2. 编辑已有文章时加载保护与内容不覆盖
expected: 打开 /admin/posts/[id] 编辑已有文章时，页面应先进入加载态；加载成功前不应允许空表单直接覆盖旧文章；若文章加载失败，应看到错误提示且提交按钮不可用。
result: pass

### 3. Cherry 单图上传插入站内 Markdown 图片链接
expected: 在编辑器中点击 image 上传一张图片后，正文中插入的是站内 Markdown 图片链接（/uploads/...），而不是 base64；上传失败时应给出可见提示。
result: pass

### 4. Cherry 图片参数常用子集前台渲染
expected: 使用当前支持的 Cherry 图片参数（如 #center、#left、#right、#float-left、#float-right、#B、#S、#R、px/% 尺寸）后，前台文章页应正确渲染，且图片保持在正文内容区域内。
result: pass

## Summary

total: 4
passed: 4
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
