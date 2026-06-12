# 数据库版本博客

## What This Is

这是一个面向个人作者的博客网站，文章内容以 Markdown 形式创作和存储，并通过网站前台向读者展示。项目同时包含面向读者的博客前台，以及面向作者的后台管理界面，用于登录、分类管理、文章增删改、图片上传与写作。

## Core Value

作者可以稳定、高效地发布和管理 Markdown 博文，读者可以清晰、顺畅地浏览文章内容。

## Current State

- **Shipped milestone:** v1.0
- **Milestone status:** shipped on 2026-05-18
- **Delivered scope:**
  - 公共首页、分类、归档、About 与文章详情阅读链路
  - 后台文章 / 分类 / 链接 / 设置 / 图片 / 导入基线
  - Cherry 正式富文本编辑器路径与 Markdown 双模式编辑闭环
- **Persisted truths:**
  - Markdown 原文仍是正文真源
  - 单管理员 + Session 后台模型维持不变
  - MySQL + Spring Boot + MyBatis-Plus + Next.js 作为项目技术基线维持不变

## Next Milestone Goals

建议下一 milestone 优先从以下方向中选择：
- 搜索与内容发现能力
- 标签聚合浏览
- 更完整的 SEO / OGP 自动化
- 图片资源治理与上传反馈细化
- 草稿 / 发布工作流进一步增强

## Context

- 内容形态来自 Markdown 博文，参考数据可来自 cnscud.github.io 的 `_posts`。
- 页面范围已经比较明确：前台包括首页/列表、详情、导航、页脚、分类与年份归档；后台包括登录、改密、文章与分类管理。
- 架构已经明确为前后端分离：Next.js 负责前台和后台页面，Spring Boot + MyBatis-Plus 提供业务 API。
- 统计需求包含两类计数：文章详情访问累计阅读次数，任意页面访问累计站点访问次数；首版按每次打开即累计，不做去重。
- 数据库存储已经明确改为 MySQL，文章正文保存 Markdown 原文，因此后续建模需要围绕文章、分类、标签、用户、站点统计与阅读统计展开。
- 后台按单管理员模型设计，登录使用 Session。
- “关于网站”页面来自普通文章：由作者从文章中选择一篇作为 About 页面。
- 导航中的自定义链接作为站点配置项管理，支持名称、URL 和排序；文章图片首版采用本地上传。
- 首版支持从现有 Markdown 文件批量导入文章到数据库；slug 或标题冲突时跳过并提示，关键字段缺失时自动补占位值后导入。

## Constraints

- **Content format**: 文章以 Markdown 为核心格式，并带 frontmatter 元信息
- **Backend stack**: 服务端使用 Spring Boot + MyBatis-Plus
- **Database**: 持久化层使用 MySQL
- **Scope**: 首版同时覆盖前台阅读与后台管理
- **Audience**: 单作者个人博客
- **Auth model**: 单管理员 + Session
- **Storage model**: 文章正文保存 Markdown 原文，图片首版本地上传

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 以个人博客网站而不是通用 CMS 初始化项目 | 当前需求围绕单作者发布与读者浏览展开，产品边界清晰 | ✓ Good |
| 前后台都纳入 v1 规划 | 只有同时具备内容管理与内容展示，博客才形成完整闭环 | ✓ Good |
| 数据库存储使用 MySQL | 用户已明确调整数据库选型 | ✓ Good |
| 服务端使用 Spring Boot + MyBatis-Plus 实现 | 用户明确要求服务端采用 Java，并倾向 MyBatis-Plus 方案 | ✓ Good |
| 后台认证采用单管理员 + Session | 当前是个人博客后台，优先简单稳定的后台登录模型 | ✓ Good |
| 文章格式以 Markdown + frontmatter 为准 | 内容结构和编辑体验都围绕 Markdown 设计 | ✓ Good |
| About 页面由文章中选择一篇生成 | 避免为单独页面维护额外内容模型 | ✓ Good |
| 首版支持批量导入现有 Markdown 文件 | 用户已有参考 `_posts` 数据来源，希望能导入数据库 | ✓ Good |
| 自定义链接作为站点配置项管理 | 链接不属于文章实体，作为站点级配置更合适 | ✓ Good |
| 导入缺关键字段时自动补占位值 | 既满足“允许导入”，又避免数据库出现过多无意义空值 | ✓ Good |
| Cherry 作为正式后台富文本编辑器路线 | 兼容 Markdown 主体、图片上传链路与前台参数渲染闭环 | ✓ Good |

## Deferred Items

| Category | Item | Status |
|----------|------|--------|
| Experience | 标签聚合浏览 | Deferred |
| Experience | 全文搜索 | Deferred |
| Publishing | 草稿/发布工作流增强 | Deferred |
| Editing | 更完整的图片上传部分失败反馈 | Deferred |
| Assets | 孤儿图片治理 | Deferred |
| SEO | 高级 SEO / OGP 自动化 | Deferred |

## Evolution

This document evolves at milestone boundaries and major product direction changes.

---
*Last updated: 2026-05-18 after v1.0 milestone completion prep*
