# Phase 1: Foundation And Content Model - Research

**Date:** 2026-05-10
**Phase:** 01 - Foundation And Content Model
**Status:** Complete

## Research Objective

回答 Phase 1 在正式规划前最关键的问题：在当前已锁定的产品和技术约束下，怎样建立一个可持续演进的前后端分离基础骨架，使后续 Phase 能顺利承接文章展示、后台管理、导入、统计和编辑能力。

## Locked Inputs From Context

- 前后端分离：`frontend/` + `backend/`
- 后端：Spring Boot + MyBatis-Plus
- 数据库：MySQL
- 认证：单管理员 + Session
- 正文存储：Markdown 原文
- tags：独立标签表
- About 页面：从普通文章中选择一篇
- 站点级配置：统一配置表
- 图片目录：按文章 ID 组织
- 导入：文件名生成 slug；冲突跳过并提示；缺关键字段自动补占位值

## Implementation Research

### 1. Backend Skeleton Recommendation

**Recommended structure**
- `backend/` 使用 Spring Boot 3.x + Maven
- 推荐分层：`controller` / `service` / `mapper` / `model.entity` / `model.dto` / `config` / `security`
- 启动类使用 `@MapperScan(...)` 扫描 MyBatis-Plus mapper 包

**Why**
- 对 Phase 1 来说，目标是先把认证、数据模型、配置与导入基础打稳，不是追求复杂模块化
- 标准分层足以支撑后续 Phase 继续往文章 CRUD、配置管理、统计查询扩展

**Planner implication**
- Phase 1 计划应显式包含：Spring Boot 骨架、统一配置、MyBatis-Plus 接入、MapperScan、MySQL datasource、基础包结构

### 2. MyBatis-Plus Setup Guidance

**Recommended setup**
- 使用 `mybatis-plus-spring-boot3-starter`（Context7 文档给出的 Spring Boot 3 对应 starter）
- 在启动类加 `@MapperScan`
- 在 `application.yml` 中显式配置：
  - datasource
  - `map-underscore-to-camel-case: true`
  - `global-config.db-config.id-type`

**Why**
- Phase 1 涉及大量关系型实体与基础 CRUD，但后续还会有归档、上一篇/下一篇、分类统计、导入冲突检查等 SQL 更敏感的查询
- MyBatis-Plus 适合作为基础 CRUD + 可控 SQL 的折中方案

**Planner implication**
- 计划中要包含：
  - MyBatis-Plus starter 与 MySQL driver 依赖
  - mapper 扫描与全局配置
  - 实体注解策略（`@TableName`、必要时 `@TableField`）
  - 后续复杂查询可预留 XML 或自定义 mapper 方法

### 3. Session-Based Admin Auth in Spring Boot

**Recommended approach**
- 使用 Spring Security 的 session/form-login 思路，而不是 JWT
- Phase 1 优先选择服务器内存 session 存储
- `/admin` 及其后续子路径要求 authenticated
- 未登录访问 `/admin` 时跳转或返回登录态要求的响应
- 登录失败保留用户名、清空密码是一个合理默认

**Why**
- 当前是单管理员后台，不需要 JWT 带来的前后端 token 编排复杂度
- 内存 session 最适合 Phase 1：依赖最少、反馈最快、便于先完成后台入口打通
- 后续若部署升级为多实例，再演进 Redis/session 持久化即可

**Important caution**
- Spring Boot / Spring Security 默认会给出默认用户机制，但这个项目不应依赖默认随机密码用户；必须明确自己的管理员账号初始化路径
- 需要尽早决定管理员初始凭证来源：启动脚本、初始化 SQL、环境变量或手工 seed

**Planner implication**
- Plan 里必须包含：
  - SecurityFilterChain 基础配置
  - `/admin/login` 或前后端约定的登录接口/流程
  - 会话保护范围
  - 管理员初始化方案
  - 改密路径的占位或最小支持

### 4. Data Model Research

**Recommended minimum entities for Phase 1**
- `admin_user`
  - id
  - username
  - password_hash
  - created_at / updated_at
- `post`
  - id
  - slug
  - title
  - author
  - published_at
  - description
  - markdown_content
  - is_about / about_selected_flag（或通过 site config 引用，不一定直接在 post 表）
  - created_at / updated_at
- `category`
  - id
  - name
  - slug
  - created_at / updated_at
- `tag`
  - id
  - name
  - slug
  - created_at / updated_at
- `post_category`
  - post_id / category_id
- `post_tag`
  - post_id / tag_id
- `site_config`
  - id（单行或 key-value 方式）
  - site_name
  - site_description
  - about_post_id
  - custom_links（JSON）或拆子表
  - created_at / updated_at

**Open choice with recommendation**
- 自定义链接已经被需求锁定为站点配置项，字段至少包含 `name + url + sort`
- 从实现简度看，Phase 1 推荐先放进 `site_config.custom_links_json`，避免过早引入独立导航表
- 但如果你更重视后续后台管理易用性，也可以直接建 `site_nav_link` 表

**Best recommendation for this repo**
- 因为当前项目还是从零开始、Phase 1 又只做基础模型，建议：
  - `site_config` 作为主配置表
  - `custom_links` 先用 JSON 字段保存
  - 等到 Phase 4 做后台管理时再决定是否拆表

**Planner implication**
- Planner 需要明确把“站点配置表 + About 引用 + 自定义链接字段策略”写进计划，不要只规划文章/分类/用户表

### 5. Markdown Import Research

**Recommended import rules**
- 输入源：本地 Markdown 文件目录
- slug：默认取文件名
- frontmatter：解析 `title/author/date/categories/tags/description`
- 缺关键字段：自动补占位值
- 冲突：跳过并生成导入结果摘要
- markdown_content：原样入库，不在导入阶段转 HTML

**Important implementation note**
- 导入器必须把“占位值规则”写死且可预测，例如：
  - 缺 title → `未命名文章-{filename}`
  - 缺 author → 默认管理员名或 `unknown`
  - 缺 date → 当前时间
- 导入报告至少应包含：成功数、跳过数、失败数、冲突项列表

**Planner implication**
- 即使 Phase 1 不做完整后台导入界面，计划里也应至少落一个“导入能力基础实现”任务，形成后续 UI 的后端基础

### 6. Database / Migration Strategy

**Recommendation**
- Phase 1 就要明确 schema 管理策略
- 即使先不做复杂迁移系统，也应至少保证：
  - schema 可重复初始化
  - 本地开发可快速启动 MySQL
  - 管理员初始账号与基础配置可 seed

**Best practical choice**
- 对 Spring Boot + MyBatis-Plus 项目，推荐同时具备：
  - 应用配置中的 datasource
  - SQL 初始化脚本或 migration 工具（二选一由 planner 细化）
- 如果 Phase 1 追求最小可执行闭环，初期可先用 schema/data SQL 初始化
- 如果一开始就希望长期可维护，则应尽早引入 migration 工具（如 Flyway）

**Planner implication**
- 计划里要明确“schema 初始化 + 管理员 seed + site config seed”属于阻塞性任务

### 7. Frontend Skeleton Research

**Recommended frontend scope in Phase 1**
- `frontend/` 用 Next.js 建立最小项目骨架
- 只需要：
  - `/admin/login` 页面
  - 登录成功后的 `/admin` 壳层占位页
  - 与后端登录接口联调的基础请求封装
  - 按 UI-SPEC 定义的基础表单/按钮/状态

**Why**
- UI-SPEC 已明确 Phase 1 不设计完整文章管理和复杂后台导航
- 所以前端 Phase 1 不应过度建设组件系统或页面层级

**Planner implication**
- 计划不要把前端做成一个庞大的后台框架；只需围绕认证入口与基础壳层即可

## Risks And Pitfalls

### High Risk
- **管理员初始化路径不清**：若没有明确 seed 机制，认证链路无法真正完成闭环
- **site_config 设计过晚**：后续 About 页面和自定义链接会缺少稳定归属
- **导入规则不稳定**：占位值、冲突策略、slug 规则若不固定，后续数据会混乱

### Medium Risk
- **过早引入复杂 UI 组件体系**：Phase 1 只需最小登录与壳层，不宜过度搭建前端设计系统
- **把 tags 做成字符串**：会直接破坏后续展示与扩展能力
- **把自定义链接先写死到前端**：会偏离已经锁定的站点配置模型

### Security Notes
- 密码必须存 hash，不能存明文
- 登录错误信息不要泄露“用户名存在但密码错误”之类可枚举信息
- `/admin` 保护范围应尽早明确
- 若前后端分离使用 cookie/session，需提前考虑 cookie 安全属性与 CORS 同源策略

## Recommended Planning Focus

Planner 应重点围绕以下 5 个落点拆 plan：

1. **项目骨架与运行环境**
   - `frontend/` Next.js 最小骨架
   - `backend/` Spring Boot + Maven + MyBatis-Plus 最小骨架
   - 本地 MySQL 连接与配置分层

2. **核心 schema 与 seed**
   - admin_user / post / category / tag / post_category / post_tag / site_config
   - 初始管理员与基础站点配置 seed

3. **认证闭环**
   - Session 登录
   - `/admin` 访问保护
   - 登录成功后的后台壳层占位
   - 改密的最小后端支持

4. **Markdown 数据模型与导入基础**
   - frontmatter 解析
   - slug 规则
   - 占位值策略
   - 冲突跳过与导入报告

5. **与 UI-SPEC 对齐的最小前端交付**
   - `/admin/login`
   - `/admin` shell placeholder
   - 表单/错误/加载/空状态

## Strong Recommendations

- **Backend build tool**：优先 Maven，便于 Spring Boot 标准化起步
- **Spring Boot version**：走 3.x 当前稳定线
- **MyBatis-Plus**：使用 Boot 3 对应 starter，显式配置 `@MapperScan`
- **Session storage**：Phase 1 用内存 session，不提前上 Redis
- **site_config**：不要省略，Phase 1 就建
- **import report**：不要只返回 boolean，至少输出结构化结果摘要
- **UI scope**：严格限制在登录页与后台壳层，不扩范围

## Research Conclusion

Phase 1 最好的规划方式，不是简单“先搭后端、再搭前端”，而是围绕一个最小闭环来组织：

- 能启动前后端
- 能连接 MySQL
- 能初始化管理员账号和站点配置
- 能完成 `/admin` 登录与登录后占位壳层
- 能把 Markdown/frontmatter 结构稳定地落到数据库模型和导入逻辑里

只要这几个点计划得足够具体，后续各 Phase 都能在这个基础上顺利展开。