# Phase 1 Replan Notes

**Date:** 2026-05-10
**Source:** `01-REVIEWS.md`
**Mode:** `--reviews` focused replan in main session

## What Was Tightened

### 01-01-PLAN.md
- 明确前端 API 封装落点：
  - `frontend/lib/api/client.ts`
  - `frontend/lib/api/auth.ts`
- 在 action 和 acceptance criteria 中都要求这些文件存在，避免执行时把认证请求逻辑随意散落在页面文件中。

### 01-02-PLAN.md
- 明确 `SiteConfig` 在 Phase 1 先锁定为：
  - `siteName`
  - `siteDescription`
  - `aboutPostId`
  - `customLinksJson`
- 明确数据库初始化策略：
  - 使用 `schema.sql + data.sql`
  - 由 Spring Boot 启动自动初始化
  - 必须在 `application.yml` 中配置 `spring.sql.init.*`
- 明确管理员账号通过 `data.sql` 固定初始化
- 明确管理员密码必须为 BCrypt hash

### 01-03-PLAN.md
- 明确认证接口协作：
  - 登录接口
  - 登录状态检查接口
  - 退出登录接口
- 明确前后端使用 cookie/session 协作
- 明确前端请求封装需要支持携带凭证
- 明确导入结果必须是结构化摘要，至少包含：
  - `successCount`
  - `skippedCount`
  - `failedCount`
  - `conflicts`
  - `placeholderFilledItems`

## Outcome

这次 replan 之后，Phase 1 的主要执行歧义已经显著减少：
- 数据库初始化方式已明确
- 管理员初始化闭环已明确
- 前后端 session 协作边界已明确
- SiteConfig 字段策略已明确
- 导入结果输出结构已明确

## Result

Current Phase 1 plans are ready for execution unless you still want another review pass.
