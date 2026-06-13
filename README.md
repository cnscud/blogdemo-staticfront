# complexblogdemo

一个前后端分离的个人博客项目：

- 前端采用 **静态化 React 应用**（`frontend-static/`），由 nginx 或静态文件服务器提供 HTML / CSS / JS
- 后端采用 **Spring Boot + MyBatis-Plus + MySQL** 提供 API 与后台能力

当前仓库已经完成前端从 Next.js 运行时向静态前端形态的主体迁移，适合继续开发、联调与后续部署到远端仓库。

---

## 项目目标

本项目用于构建一个可维护的博客系统，包含：

- 公开站点浏览
- 文章详情展示
- 分类与归档浏览
- 管理后台登录
- 文章、分类、站点配置、自定义链接、图片资源管理

当前前端目标形态是：

- 不依赖 Node.js 常驻前端服务作为生产运行时
- 使用静态构建产物部署
- 通过 `/api/*` 与后端联通

---

## 技术栈

### 前端

- React 19
- TypeScript
- Vite
- React Router
- react-markdown
- remark-gfm
- rehype-slug
- Cherry Markdown（本地静态资源方式接入）

参考：`frontend-static/package.json`

### 后端

- Spring Boot 3.5.3
- Spring Security
- MyBatis-Plus 3.5.9
- MySQL
- Java 21
- Maven

参考：`backend/pom.xml`

---

## 当前目录结构

```text
backend/                 Spring Boot 后端
frontend/                历史 Next.js 前端（保留作参考）
frontend-static/         当前静态前端工程（主开发目标）
deploy/nginx/            nginx 配置草稿
.planning/               规划文档与阶段记录
scripts/                 临时脚本 / 辅助文件
talk/                    原始需求草稿
```

### 目录说明

- `frontend-static/`：当前前端主工程，后续功能开发优先在此进行
- `frontend/`：旧前端代码，保留用于参考，不建议继续作为主运行入口
- `backend/`：后端 API、鉴权、内容管理逻辑
- `deploy/nginx/`：静态部署与 `/api/*` 代理的配置基础

---

## 当前功能完成情况

### 已完成的公开页

- 首页 `/`
- 关于页 `/about`
- 分类页 `/category/:slug`
- 归档页 `/archive/:year`
- 文章详情页 `/posts/:slug`

### 已完成的后台页面

- 登录页 `/admin/login`
- 文章列表 `/admin/posts`
- 站点配置 `/admin/settings`
- 分类管理 `/admin/categories`
- 自定义链接 `/admin/links`
- 图片资源 `/admin/images`
- 新建文章 `/admin/posts/new`
- 编辑文章 `/admin/posts/:id`

### 已验证的重要链路

- 管理员登录与未登录重定向
- 文章列表读取
- 站点配置读取 / 保存 / 恢复
- 自定义链接读取 / 保存 / 恢复
- 分类管理读取与表单渲染
- 图片资源页读取
- `/uploads/**` 图片资源访问
- 文章新建保存 / 删除恢复
- 文章编辑保存 / 恢复

---

## 已知问题

当前迁移主体已经完成，但仍有一个待继续处理的问题：

- Cherry 编辑器中的“图片上传后自动写回正文 Markdown”行为还没有完全稳定收口

这不影响当前项目的大多数公开页、后台管理页和保存链路验证，但如果你要继续打磨编辑器体验，建议把它作为一个独立问题继续处理。

---

## 本地运行

### 1. 准备 MySQL

确保本地可访问一个 MySQL 数据库，并准备：

- `backend/src/main/resources/db.properties`

项目提供模板：

- `backend/src/main/resources/db.properties.example`

示例：

```properties
db.host=localhost
db.port=3306
db.name=blog1
db.username=dbuser
db.password=password
```

> 不要把真实密码提交到仓库。

---

### 2. 启动后端

```bash
export JAVA_HOME="/Library/Java/JavaVirtualMachines/zulu-21.jdk/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
/Users/yunfei/devtools/maven3/bin/mvn -f backend/pom.xml spring-boot:run
```

默认地址：

- `http://127.0.0.1:8080`

健康检查：

```text
GET /api/health
```

---

### 3. 启动静态前端开发服务

```bash
npm --prefix frontend-static install --registry=https://registry.npmjs.org
npm --prefix frontend-static run dev -- --host 127.0.0.1
```

默认地址：

- `http://127.0.0.1:4173`

开发模式下，Vite 会代理：

- `/api/*` → `http://127.0.0.1:8080`
- `/uploads/*` → `http://127.0.0.1:8080`（依赖后端静态资源映射）

---

### 4. 开发默认管理员

当前开发环境默认管理员：

- 用户名：`admin`
- 密码：`admin123`

如果数据库里已有旧密码 hash，请手动更新 `admin_user.password_hash`。

---

## 常用本地访问地址

### 公开站点

- 首页：`http://127.0.0.1:4173/`
- 关于页：`http://127.0.0.1:4173/about`
- 分类页示例：`http://127.0.0.1:4173/category/mysql`
- 归档页示例：`http://127.0.0.1:4173/archive/2026`
- 详情页示例：`http://127.0.0.1:4173/posts/about-this-blog`

### 管理后台

- 登录页：`http://127.0.0.1:4173/admin/login`
- 文章列表：`http://127.0.0.1:4173/admin/posts`
- 站点配置：`http://127.0.0.1:4173/admin/settings`
- 分类管理：`http://127.0.0.1:4173/admin/categories`
- 自定义链接：`http://127.0.0.1:4173/admin/links`
- 图片资源：`http://127.0.0.1:4173/admin/images`

---

## 构建静态前端

生成静态构建产物：

```bash
npm --prefix frontend-static run build
```

默认产物目录：

- `frontend-static/dist/`

这部分适合给 nginx 或其他静态文件服务器托管。

---

## nginx 部署思路

仓库中已有部署草稿：

- `deploy/nginx/blogdemo-static.conf`

核心思路：

1. 静态托管 `frontend-static/dist/`
2. `/api/*` 反向代理到 Spring Boot
3. `/uploads/*` 指向上传目录
4. 前端路由使用 `index.html` fallback

适合的目标形态：

- 前端仅由静态文件服务器提供
- 后端独立运行
- 两者通过同域 `/api/*` 协作

---

## 推荐开发流程

### 日常开发建议

1. 后端先启动
2. 启动 `frontend-static` 开发服务
3. 优先在 `frontend-static/` 中继续开发
4. 每次改动后先做本地验证，再决定是否提交

### 推荐检查顺序

```bash
# 前端构建检查
npm --prefix frontend-static run build

# 后端测试
mvn -f backend/pom.xml test
```

### 如果你要继续收尾编辑器问题

建议把它当成单独问题处理，不要和主体迁移混在一起。当前仓库已经有多个清晰回溯点，适合小步实验。

---

## 迁移说明

当前仓库保留了旧的 `frontend/`（Next.js）目录，但当前推荐的开发和部署方向已经切到：

- `frontend-static/`

如果后续继续向远端仓库提交，建议默认围绕：

- `frontend-static/`
- `backend/`
- `deploy/nginx/`

继续演进。

---

## 提交到远端前建议确认

在推送到远端仓库前，建议至少确认：

- 后端能启动
- `frontend-static` 能构建
- 公开页可访问
- 管理后台登录正常
- `/uploads/**` 可访问
- README 与当前运行方式一致

---

## 备注

这是一个仍在推进中的项目仓库。
当前最重要的定位已经从“Next.js 运行时博客”切换为：

> **静态前端 + Spring Boot API 的博客系统**

后续如继续迭代，建议始终围绕这个运行模型展开。