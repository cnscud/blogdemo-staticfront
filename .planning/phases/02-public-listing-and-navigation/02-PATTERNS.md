# Phase 2: Public Listing And Navigation - Patterns

## Pattern Mapping Result

当前仓库还没有现成的公共首页实现，因此 Phase 2 仍然是“在已建立工程基础上创建新公共页面与接口”的阶段。但已有的前后端骨架、命名、配置和视觉参考已经足够形成明确的落点模式。

## Reusable Assets

### Frontend
- `frontend/app/layout.tsx` — 当前全局布局入口，可继续承载公共页面结构
- `frontend/app/globals.css` — 全局样式入口，适合作为 Phase 2 公共站点样式承载处
- `frontend/lib/api/client.ts` — 已有基础请求封装，可继续扩展 public API 请求
- `frontend/lib/api/auth.ts` — 命名方式可作为 `public.ts` / `site.ts` / `posts.ts` 之类 API 封装参考

### Backend
- `backend/src/main/java/com/cnscud/blog/controller/` — 已建立 controller 分层
- `backend/src/main/java/com/cnscud/blog/service/` — 已建立 service 分层
- `backend/src/main/java/com/cnscud/blog/mapper/` — 已建立 mapper 分层
- `backend/src/main/java/com/cnscud/blog/model/entity/` — 已有 post/category/tag/site_config 实体可扩展使用
- `backend/src/main/resources/db/schema.sql` — 当前 schema 已具备支撑首页数据的核心表

## Established Conventions To Preserve

1. **Frontend routing**
   - 使用 Next.js App Router
   - 当前已有 `/admin/*` 路由，Phase 2 应新增 public routes，而不是把公共首页塞进 admin 结构

2. **Backend API naming**
   - admin API 已使用 `/api/admin/*`
   - public API 应新建 `/api/public/*` 或等价分组，保持边界清晰

3. **Data source rules**
   - `description` 与 `markdown_content` 已存在
   - `site_config` 是站点配置源
   - `category` / `post_category` / `post` 已足以支持分类统计
   - `published_at` 已足以支持按年份聚合

4. **Visual reference**
   - `prototypes/quiet-landscape-study/index.html`
   - `prototypes/quiet-landscape-study/article-detail.html`
   这两者应被视为当前默认视觉参考，而不是另起一套风格

## File-Level Guidance For New Code

### frontend/
- `frontend/app/page.tsx` — 首页主列表入口
- `frontend/app/category/[slug]/page.tsx` — 分类列表页
- `frontend/app/archive/[year]/page.tsx` — 年份归档列表页
- `frontend/components/` 下可新增：
  - `PublicNav`
  - `SidebarFacets`
  - `ArticleList`
  - `Pagination`
  - `SiteFooter`
- `frontend/lib/api/` 下建议新增：
  - `public.ts`
  - `posts.ts`
  - `site.ts`

### backend/
- controller 层建议新增：
  - `PublicSiteController`
  - `PublicPostController`
- service 层建议新增：
  - `PublicSiteService`
  - `PublicPostService`
- mapper 层如需复杂聚合查询，可为：
  - `PostMapper`
  - `CategoryMapper`
  - `SiteConfigMapper`
 追加自定义查询方法

## Planning Implication

Phase 2 的 planner 不应把工作拆成“全新系统”，而应在已有基础上完成：
- 新增 public routes
- 新增 public API
- 扩展现有实体查询能力
- 复用现有 request 封装方式
- 复用 quiet-landscape-study 作为视觉标准
