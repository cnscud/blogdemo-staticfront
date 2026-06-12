---
phase: 03-article-detail-experience
reviewed: 2026-05-12T10:07:02Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - backend/src/test/resources/application.properties
  - backend/src/test/java/com/cnscud/blog/controller/publicapi/PublicPostControllerTest.java
  - backend/src/main/resources/db/schema.sql
  - backend/src/main/resources/db/data.sql
  - backend/src/main/java/com/cnscud/blog/service/publicapi/PublicPostService.java
  - frontend/lib/api/client.ts
  - frontend/lib/api/posts.ts
  - frontend/app/posts/[slug]/page.tsx
  - frontend/components/MarkdownProse.tsx
  - frontend/components/MarkdownProse.test.tsx
  - frontend/package.json
  - frontend/vitest.config.ts
findings:
  critical: 0
  warning: 1
  info: 0
  total: 1
status: issues_found
---

# Phase 3: Code Review Report

**Reviewed:** 2026-05-12T10:07:02Z  
**Depth:** standard  
**Files Reviewed:** 12  
**Status:** issues_found

## Summary

本次复审重点确认了上一轮“测试会改写共享开发数据库”的 blocker 是否已经解除，并重新检查了文章详情链路相关的后端 service、测试配置、数据库初始化脚本、前端 API 调用、详情页和 Markdown 渲染实现。

本轮确认以下结论：
- 之前的 blocker 已解决：`backend/src/test/resources/application.properties` 现在连接的是 `blog1test`，不再直连共享开发库 `blog1`，因此“测试覆盖真实开发数据”的发布阻断问题已消除。
- 当前 **BLOCKER 为 0**。
- 但当前 **WARNING 仍为 1**：测试仍依赖一个固定的持久化本地 MySQL 库，且初始化脚本不会在每次执行前清空旧数据，因此这组回归测试仍然不是完全隔离、可重复的。

## Warnings

### WR-01: 回归测试仍依赖固定持久化 `blog1test` 数据库，测试结果会受残留数据污染

**File:** `backend/src/test/resources/application.properties:2-8`, `backend/src/main/resources/db/schema.sql:1-64`, `backend/src/main/resources/db/data.sql:1-90`, `backend/src/test/java/com/cnscud/blog/controller/publicapi/PublicPostControllerTest.java:12-60`  
**Classification:** WARNING  
**Issue:** 虽然测试已经从共享开发库迁出到 `blog1test`，但它仍然连接一个固定的本地持久化数据库，而不是一次性测试库。`spring.sql.init.mode=always` 只会重复执行初始化脚本；`schema.sql` 全部使用 `create table if not exists`，不会清表；`data.sql` 主要是 `insert ... where not exists`，也不会移除旧数据。这意味着 `blog1test` 里只要残留了历史数据、人工调试数据或其他测试写入的数据，`PublicPostControllerTest` 中对相邻文章顺序和数据集形状的断言就会被污染，导致结果依赖本机数据库现状而不是测试自身准备的数据。此前“会改写共享开发数据”的 blocker 已解除，但“测试不具备完全隔离性、可重复性”的可靠性问题仍然存在。  
**Fix:** 把这组集成测试切到真正一次性的测试数据库。最直接的修复是使用 Testcontainers MySQL，或在 test profile 下于每次启动前显式 drop/recreate schema，再导入固定 seed，保证每次跑测前数据库都是干净的。

```properties
# src/test/resources/application-test.properties
spring.datasource.url=jdbc:tc:mysql:8.4:///blog_test
spring.datasource.driver-class-name=org.testcontainers.jdbc.ContainerDatabaseDriver
spring.datasource.username=test
spring.datasource.password=test
spring.sql.init.mode=always
spring.sql.init.schema-locations=classpath:db/schema.sql
spring.sql.init.data-locations=classpath:db/data.sql
```

并在测试类中固定使用 test profile，避免继续绑定到开发者本机的长期存在数据库：

```java
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PublicPostControllerTest {
}
```

---

_Reviewed: 2026-05-12T10:07:02Z_  
_Reviewer: Claude (gsd-code-reviewer)_  
_Depth: standard_
