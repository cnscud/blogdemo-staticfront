---
phase: 2
reviewers: [codex]
reviewed_at: 2026-05-11T00:15:00+08:00
plans_reviewed:
  - 02-01-PLAN.md
  - 02-02-PLAN.md
  - 02-03-PLAN.md
---

# Phase 2 Review — Plan Stage

## Codex Review

### Summary

这 3 份计划的主干拆分是合理的，基本覆盖了 Phase 2 的核心交付：公共 API、首页/分类/归档路由、导航/侧栏/列表/分页/页脚，以及最后一轮交互与验证收口。但它现在还不能算“可直接执行”：`SITE-06` 的闭环没有真正落地方案，`/api/public/*` 的前端转发链路遗漏，页脚访问数的数据来源与当前 schema 不一致，且 `quiet-landscape-study` 与 UI-SPEC 存在明显视觉合同冲突。总体上，不是方向错，而是还有几处会导致执行中返工的关键缺口。

### Strengths

- 三段式拆分清晰：先做公共数据层，再做公共路由/UI 壳层，最后补交互和验证，符合这个阶段“先通路、再成形、再验收”的节奏。
- 前后端拆分总体合理：前端用独立路由 `/`、`/category/[slug]`、`/archive/[year]`，后端用 `/api/public/*` 分组，和“单条件筛选、非 query 参数”的已锁定决策一致。
- 有明确的范围控制意识，没有把标签聚合、后台 UI、复合筛选直接拉进来。
- 对摘要规则、排序、分页模式、active 状态、empty state 都有明确合同，实施歧义不大。

### Concerns

- **HIGH**: `SITE-06` 没有真正闭环。需求要求“关于网站”入口能跳到被选中的 About 文章页面，但当前研究与计划更像“预留未来路由/占位链接”，会导致需求映射落空。
- **HIGH**: 前端到后端的 `/api/public/*` 转发链路遗漏。当前已有 `next.config.ts` 只转发 `/api/admin/*`，但 Phase 2 没有计划显式补 `/api/public/*` rewrite。
- **HIGH**: 页脚访问数的数据源未定义。当前 schema 中没有站点访问数字段，也没有独立 metrics 表；如果直接做真实值，就会把 Phase 4 的一部分提前引入。
- **MEDIUM**: `quiet-landscape-study` 的视觉方向与当前 `02-UI-SPEC.md` 里的默认蓝白色板存在冲突，执行时容易出现两套标准打架。
- **MEDIUM**: 测试/验证覆盖偏浅，尚不足以拦住 Phase 2 最关键的行为回归：15 篇分页上限、倒序排序、摘要 fallback、category/year 单条件路由、custom link 新窗口、About 行为。
- **LOW**: tags preview 在本阶段并非主成功标准，继续放在计划里可能引入不必要的 join 与样式复杂度。

### Suggestions

1. 先把 `SITE-06` 定义清楚，再执行。可选：
   - 把需求明确降成“展示 About 入口，不保证正文页”
   - 或补一个最小 About 落点，使其真正可达
2. 在 `02-01` 或 `02-02` 中显式加入：
   - 扩展 `frontend/next.config.ts` 支持 `/api/public/*` rewrite
3. 对页脚访问数做范围裁剪：
   - 如果本阶段只需要占位，就在计划里明写 placeholder / 固定值
   - 如果要真实值，就承认这是提前引入 metrics 数据模型
4. 把 `quiet-landscape-study/frontend-style-guide.md` 升级为真正的视觉 source of truth，至少同步字体、主色、hero 结构到 `02-UI-SPEC.md`
5. 把验证标准从“入口存在”提升到“关键规则成立”
6. 如果不想扩大范围，建议把 tags preview 从本阶段计划文本里删掉

### Risk Assessment

**Overall Risk Level: Medium-High**

当前主要风险不在实现难度，而在计划前提不一致：About 入口闭环、public API 转发、访问数数据源、视觉合同这四点还没统一。如果先把这几项收敛，Phase 2 风险会显著下降。