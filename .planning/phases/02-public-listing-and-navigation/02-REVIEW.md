# Phase 2 Code Review

**Phase:** 02 - public-listing-and-navigation  
**Reviewed:** 2026-05-11  
**Depth:** standard  
**Status:** Issues found

---

## Summary

Phase 2 已经把公共首页、分类页、归档页、About 页以及对应 public API 基线拉起来了，前后端运行链路也已经形成。不过当前实现里还存在几处会影响后续继续开发或影响真实行为一致性的高优先级问题，主要集中在 API 语义、SSR fallback、以及阶段边界被样例数据掩盖这三类上。整体上属于“基线已可运行，但还不够稳”的状态。

---

## Findings

### HIGH — `PublicPostListItemDto` 与计划合同偏离，引入了本阶段不应提前拉入的 tag preview

**Why it matters**
在 replan 之后，`02-01-PLAN.md` 已明确要求不要把 tags preview 拉入本阶段 DTO，但当前实现里 `PublicPostListItemDto` 仍然保留了 `List<String> tags`，前端 `ArticleList` 也在渲染 tag 样式。这会让 Phase 2 再次渗入本不想提前处理的 tag 展示范围。

**Evidence**
- `backend/src/main/java/com/cnscud/blog/model/dto/publicapi/PublicPostListItemDto.java`
- `backend/src/main/java/com/cnscud/blog/service/publicapi/PublicPostService.java`
- `frontend/components/ArticleList.tsx`
- `.planning/phases/02-public-listing-and-navigation/02-01-PLAN.md`

**Recommended fix**
移除 Phase 2 列表 DTO 和前端列表中的 tags 依赖；如果你坚持当前 UI 要显示 tag，则需要同步修正 plan/review/boundary，而不是让实现悄悄偏离计划。

---

### HIGH — SSR fallback 通过 `return null as T` 吞掉后端不可达错误，会掩盖真实接口问题

**Why it matters**
`frontend/lib/api/client.ts` 现在在 server-side fetch 失败时直接 `return null as T`。这虽然让 build 能过，但也会把真实 public API 故障静默降级成“页面能渲染 placeholder”。一旦后端接口坏掉，页面可能看起来还正常，导致问题被拖后发现。

**Evidence**
- `frontend/lib/api/client.ts`

**Recommended fix**
把这种 fallback 限定在明确的 build-time/static fallback 路径，而不是在通用 client 里无差别吞掉所有 SSR 错误。至少要区分：
- build 期允许静态 fallback
- runtime SSR / request-time 不应静默吞错

---

### MEDIUM — public API 目前仍全部返回样例数据，没有真正接到数据库查询

**Why it matters**
Phase 2 的 public API controller/service 虽然存在，但 `PublicPostService` / `PublicSiteService` 主要仍然返回样例或静态拼装数据。当前这对页面骨架验证是够的，但对“公共首页已具备真实数据查询能力”的说法要更谨慎，否则会高估阶段完成度。

**Evidence**
- `backend/src/main/java/com/cnscud/blog/service/publicapi/PublicPostService.java`
- `backend/src/main/java/com/cnscud/blog/service/publicapi/PublicSiteService.java`

**Recommended fix**
如果你要把 Phase 2 视为已完成，应尽快把这些 service 接到真实 mapper 查询；否则 Phase 2 更准确地说是“public UI baseline complete”，而不是“public data layer complete”。

---

### MEDIUM — About 页面虽然可达，但与“选中的 About 文章”模型还没有真正打通

**Why it matters**
你们已经把 About 页面定义成“从普通文章中选择一篇”，但当前 `/about` 更多是一个可达落点，而不是从 `site_config.about_post_id` 驱动的内容页。这满足了“不是死链接”，但还没完全满足“模型已贯通”。

**Evidence**
- `frontend/app/about/page.tsx`
- `backend/src/main/java/com/cnscud/blog/model/entity/SiteConfig.java`
- `.planning/phases/02-public-listing-and-navigation/02-CONTEXT.md`

**Recommended fix**
如果不想提前实现完整详情页，至少让 `/about` 从 `site_config` 取 About 文章的标题/摘要/内容入口信息，而不是纯静态占位。

---

### LOW — `STATE.md` 顶部 frontmatter 仍带有异常残片，后续工具兼容性可能受影响

**Why it matters**
当前 `STATE.md` 顶部存在异常片段（之前写入时留下的损坏标记），虽然正文状态已大致同步，但这类格式问题后续可能影响依赖 frontmatter/结构化解析的工具流程。

**Evidence**
- `.planning/STATE.md`

**Recommended fix**
在继续更后面的 phase 前，清理 `STATE.md` 顶部异常残片，保证 frontmatter 结构干净可解析。

---

## Overall Assessment

**Risk Level:** Medium

当前 Phase 2 已有真实页面与接口基础，功能方向没有偏题，说明工程推进是有效的；但一些实现为了先跑通而引入了“样例数据 + 通用静默 fallback”这类策略，会在后续阶段逐渐变成隐患。如果先把上面几项问题收掉，再进入 Phase 3，会更稳。