# Phase 2 Replan Notes

**Date:** 2026-05-11
**Source:** `02-REVIEWS.md` (Codex)
**Mode:** `--reviews` focused replan in main session

## What Was Tightened

### 02-01-PLAN.md
- 从 public DTO 中移除了本阶段不必要的 tags preview 要求
- 明确页脚访问数本阶段先使用 placeholder / 默认值，不提前引入真实 metrics 累计模型

### 02-02-PLAN.md
- 显式加入 `frontend/next.config.ts` 的 `/api/public/:path*` rewrite 要求
- 明确 `prototypes/quiet-landscape-study/` 及其 `frontend-style-guide.md` 是当前视觉 source of truth
- 规定当 `02-UI-SPEC.md` 旧蓝白默认 token 与 quiet-landscape-study 冲突时，以 quiet-landscape-study 为准，但不改变信息架构

### 02-03-PLAN.md
- 为 `SITE-06` 增加最小闭环要求：About 入口必须可达，不能只是死链接或未来占位
- 若本阶段不实现完整详情正文，也必须提供可用的 `/about` 落点或等价真实入口

## Outcome

这轮 replan 之后，Phase 2 最重要的执行歧义已显著减少：
- public API 本地联通链路已补齐
- 页脚访问数不会隐式引入 Phase 4 metrics 范围
- 视觉基准已统一到 quiet-landscape-study
- About 入口不再允许停留在“未来再说”的半闭环状态

## Result

Phase 2 plans are in a significantly better state for execution, though a fresh verification pass would still be ideal before implementation begins.
