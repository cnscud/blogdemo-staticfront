# Phase 1: Foundation And Content Model - Patterns

## Pattern Mapping Result

当前仓库没有可复用业务代码，也没有既有前端/后端实现，因此本阶段不存在“照着现有代码模式扩展”的传统 pattern map。

## Reusable Assets

None yet.

## Established Conventions To Preserve

虽然没有源码模式可复用，但以下约束已经是本阶段必须遵守的“上游模式”：

1. **Repository layout**
   - 使用 `frontend/` + `backend/` 顶层目录

2. **Backend stack**
   - Spring Boot + MyBatis-Plus + MySQL
   - Session-based admin auth

3. **Content modeling**
   - Markdown 原文入库
   - tags 独立标签表
   - site_config 统一站点配置
   - About 页面引用普通文章

4. **Frontend scope**
   - Phase 1 只实现 `/admin/login` 与 `/admin` 基础壳层
   - 不提前实现完整文章管理界面

## File-Level Guidance For New Code

### backend/
- `pom.xml` — Maven 管理依赖
- `src/main/java/.../Application.java` — Spring Boot 启动类 + `@MapperScan`
- `src/main/java/.../config/` — 安全、CORS、Jackson、Web 配置
- `src/main/java/.../security/` — Session 登录、认证入口、密码加密
- `src/main/java/.../controller/` — admin auth / health / import 等控制器
- `src/main/java/.../service/` — 登录、改密、导入、站点配置等服务层
- `src/main/java/.../mapper/` — MyBatis-Plus mapper
- `src/main/java/.../model/entity/` — admin_user, post, category, tag, relation, site_config
- `src/main/resources/application.yml` — datasource 与 mybatis-plus 配置
- `src/main/resources/mapper/` — 如需自定义 SQL，可放 XML

### frontend/
- `package.json` — Next.js 项目依赖
- `app/admin/login/page.tsx` 或等价路由 — 登录页
- `app/admin/page.tsx` 或等价路由 — 后台壳层占位页
- `components/ui/` — Phase 1 最小基础组件（Button/Input/FormField/Alert）
- `lib/api/` — 与后端认证接口对接的请求封装
- `styles/` 或全局样式文件 — 对齐 01-UI-SPEC 的 tokens

## Planning Implication

本阶段计划应以“明确目标结构 + 明确约束 + 从零搭建”为主，而不是“寻找仓库内类似文件复制修改”。

也就是说：
- planner 应把文件结构、配置、数据模型、认证闭环、导入基础能力写得足够具体
- executor 不能依赖“照现有文件抄模式”，因为现有仓库没有对应代码可抄
