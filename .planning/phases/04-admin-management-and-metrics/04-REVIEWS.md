---
phase: 4
reviewers: [codex]
reviewed_at: 2026-05-13T22:04:00+08:00
plans_reviewed:
  - 04-01-PLAN.md
  - 04-02-PLAN.md
  - 04-03-PLAN.md
  - 04-04-PLAN.md
status: ready-with-minor-caveats
---

# Cross-AI Plan Review — Phase 4 (Execution Readiness Confirmation)

## Codex Re-Review

# Phase 4 Plan Re-Review

## 1. Summary
修订后的 Phase 4 计划整体上已经接近可执行状态，前一轮评审中的核心问题基本都已被吸收，尤其是数据建模、发布约束、统计口径、上传安全边界和 Markdown 编辑范围控制方面，方向已经清晰。当前剩余的问题主要集中在少数跨模块边界规则还不够落地，属于实现前最好再补一层明确约定的级别，而不是需要重做方案的级别。结论上，可以认为**已基本 ready for execution，仅有少量中低风险细节建议在开工前补齐**。

## 2. Strengths
- 草稿 / 已发布状态、编辑页决策点、发布校验之间的关系已经明确，执行时不容易再出现状态漂移。
- `slug` 唯一性和发布约束已进入计划，能有效避免文章管理主流程中的核心数据一致性问题。
- 统计方案已经从“模糊记录”收敛为明确字段和规则，`post.view_count` 与 `site_config.site_visit_count` 的职责边界清楚。
- 统计行为限定为 public-only，且要求原子自增、失败请求不计数，避免了实现后再返工统计口径。
- 图片上传安全边界已经有明确约束，首版方案足够克制，没有把范围扩散到媒体库系统。
- Markdown 编辑器范围控制得当，避免在 Phase 4 混入富文本、实时预览、自动保存等高风险扩展项。
- 导入流程开始关注默认状态、冲突处理、错误处理和结果摘要，说明方案已经从“能导入”推进到“可运营”。

## 3. Remaining Concerns

- **MEDIUM**：`04-02` 仍缺少关联删除/失效场景的明确规则。  
  当前看到了分类 CRUD、站点配置、About 文章选择和自定义链接分离，但还没有看到这些对象在“被删除、改为草稿、取消发布”时的系统行为定义。最典型的是：
  - 被站点配置选为 `aboutPostId` 的文章如果转为草稿或被删除，前台和后台应如何回退；
  - 某分类被删除后，已关联文章是置空、阻止删除，还是迁移到默认分类。  
  这些属于跨页面一致性问题，若不先定规则，开发时很容易各处各写一套判断。

- **MEDIUM**：`04-03` 的站点访问统计触发矩阵仍可能不够完整。  
  已明确“文章详情页成功访问时同时增加站点访问和文章阅读数”，但 `site_visit_count` 在其他 public 页面上的计数边界目前仍未体现得足够具体，例如首页、分类页、About 页、独立内容页是否都计入站点访问。若只在文章详情累加，会与“站点访问数”直觉不一致；若多个 public 页面都计入，需要在计划中列成明确矩阵，避免实现者自行猜测。

- **LOW**：图片上传后的生命周期策略还未见明确。  
  首版安全边界已经足够，但如果文章删除、内容移除图片引用、导入失败或覆盖时产生孤儿文件，是否接受保留、是否需要后台手动清理入口，目前未见约定。这个问题不阻塞 Phase 4 开发，但会影响后续运维预期和测试口径。

- **LOW**：导入流程的批处理语义还可以再明确一层。  
  计划已覆盖默认行为、冲突处理和错误处理，但若是批量导入，遇到部分失败时到底是“逐篇继续并汇总结果”还是“整批失败回滚”，目前仍可能存在实现分歧。不是高风险问题，但最好在执行前固定。

## 4. Suggestions
- 为 `aboutPostId` 和分类删除补一条明确规则，至少覆盖“删除 / 变草稿 / 取消发布”三种失效场景。
- 给 `site_visit_count` 增加一张简短触发表，逐项列出哪些 public 页面成功访问会计数，哪些不会。
- 明确首版图片文件策略是否允许孤儿文件存在；如果允许，直接写入非目标范围，避免开发时额外扩展。
- 为导入补一句批处理语义定义，例如“逐篇处理，失败不回滚整批，并在结果摘要中输出 created/updated/skipped/failed”。

## 5. Risk Assessment
**MEDIUM**

整体方案已经具备执行条件，核心逻辑和边界比上一版成熟很多，风险不再来自主流程设计错误，而主要来自少数“跨模块一致性规则”未完全钉死。如果在开发开始前把上述几个行为约定补齐，项目风险可以进一步降到 **LOW**。

## Practical Conclusion

Phase 4 is now effectively ready for execution.

Before execution, it would still be beneficial to tighten four small cross-plan behavior rules:
1. About article invalidation behavior
2. Category delete effect on linked articles
3. Explicit site visit counting matrix across public pages
4. Batch import partial-failure semantics

These are execution-readiness refinements, not blockers.
