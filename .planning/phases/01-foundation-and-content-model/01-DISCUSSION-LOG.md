# Phase 1: Foundation And Content Model - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-10
**Phase:** 1-Foundation And Content Model
**Areas discussed:** 数据模型切分, Session 落地方式, 导入映射规则, 文件与工程布局

---

## 数据模型切分

| Option | Description | Selected |
|--------|-------------|----------|
| 独立标签表 | post、tag、post_tag 三张关系，后续展示和统计更稳 | ✓ |
| 文章内字符串 | 直接存在文章记录里，开发更快但后续扩展差 | |
| JSON 数组 | 存在文章表 JSON 字段里，介于两者之间 | |

**User's choice:** 独立标签表
**Notes:** tags 需要为后续展示与扩展保留规范关系建模。

---

## 站点级配置

| Option | Description | Selected |
|--------|-------------|----------|
| 统一站点配置表 | 做一个 site_settings / site_config 表，集中管理站点级信息 | ✓ |
| 拆成多张表 | 导航链接、About 配置、站点信息分别独立建表 | |
| 配置文件为主 | 放在文件里，数据库只存少量动态项 | |

**User's choice:** 统一站点配置表
**Notes:** 自定义链接和 About 等站点级信息统一放在站点配置模型中。

---

## Session 落地方式

| Option | Description | Selected |
|--------|-------------|----------|
| 先用服务端内存 | 单管理员首版最简单，后续再演进 Redis / 持久化 | ✓ |
| 数据库持久化 | 从一开始就把 session 存数据库 | |
| Redis | 从一开始就为可扩展和多实例部署做准备 | |

**User's choice:** 先用服务端内存
**Notes:** Phase 1 优先追求简单和快速落地。

---

## 导入映射规则

| Option | Description | Selected |
|--------|-------------|----------|
| 文件名生成 | 以 Markdown 文件名作为默认 slug，最直观也便于迁移现有内容 | ✓ |
| 标题生成 | 根据 title 自动转 slug | |
| 优先 frontmatter | 有 slug 字段用 slug，没有再回退其他规则 | |

**User's choice:** 文件名生成
**Notes:** 批量导入优先兼容现有 Markdown 文件体系。

---

## 工程布局

| Option | Description | Selected |
|--------|-------------|----------|
| frontend + backend | 前端和 Spring Boot 分成两个顶层目录，清晰直接 | ✓ |
| apps/ 分层 | 如 apps/web 和 apps/api，更偏 monorepo 风格 | |
| 后端为主仓库 | 根目录放 Java，前端作为子目录 | |

**User's choice:** frontend + backend
**Notes:** 当前项目希望前后端职责清晰、目录直接。

---

## 上传路径

| Option | Description | Selected |
|--------|-------------|----------|
| 按文章 slug | 如 uploads/posts/{slug}/，最稳定直观 | |
| 按文章 ID | 如 uploads/posts/{id}/，后端更好控但不直观 | ✓ |
| slug+日期 | 同时兼顾唯一性和可读性 | |

**User's choice:** 按文章 ID
**Notes:** 文章图片目录按文章 ID 组织。

---

## Claude's Discretion

- 占位值命名细节留给后续研究与规划
- 统一站点配置表的字段设计留给后续研究与规划

## Deferred Ideas

- 标签聚合页
- 全文搜索
- 草稿/发布工作流
- 富文本双模式完整体验