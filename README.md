# complexblogdemo

这是一个基于 GSD 规划推进中的个人博客项目。

当前已完成 Phase 1 的基础工程闭环：
- `frontend/`：Next.js 管理端骨架
- `backend/`：Spring Boot + MyBatis-Plus + MySQL 基础工程
- 管理员登录与 Session 基线
- 核心 schema / seed
- Markdown 导入基础服务形状

## 技术栈

- Frontend: Next.js + React + TypeScript
- Backend: Spring Boot 3.5 + MyBatis-Plus
- Database: MySQL
- Java: 21

## 目录结构

- `frontend/` — 管理端前端代码
- `backend/` — 后端服务代码
- `.planning/` — GSD 规划与阶段文档
- `talk/` — 原始需求草稿

## 本地运行

### 1. 准备 MySQL

确保本地可用一个 MySQL 数据库，然后在后端资源目录中准备数据库配置文件：

- `backend/src/main/resources/db.properties`

项目已提供模板：

- `backend/src/main/resources/db.properties.example`

你可以复制并按实际环境修改：

```properties
db.host=localhost
db.port=3306
db.name=blog1
db.username=dbuser
db.password=password
```

### 2. 启动后端

```bash
export JAVA_HOME="/Library/Java/JavaVirtualMachines/zulu-21.jdk/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
/Users/yunfei/devtools/maven3/bin/mvn -f backend/pom.xml spring-boot:run
```

后端会通过 `application.yml` 自动导入 `classpath:db.properties`。

生产环境建议：
- 保留 `db.properties.example` 进版本控制
- 真实 `db.properties` 按部署环境单独提供
- 不要把生产数据库密码提交到仓库

如果部署环境不方便放在 classpath，也可以在打包或部署阶段把 `db.properties` 放入应用可读取的位置后再启动。

后端默认监听：`http://localhost:8080`

健康检查接口：

```text
GET /api/health
```

### 3. 启动前端

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

前端默认监听：`http://localhost:3000`

当前已提供：
- `http://localhost:3000/admin/login`
- `http://localhost:3000/admin`

### 4. 开发默认管理员

当前开发环境里使用：
- 用户名：`admin`
- 密码：`admin123`

如果数据库中已有旧密码 hash，需要手动更新 `admin_user` 表里的 `password_hash`。

## 生产环境配置说明

当前项目优先使用 properties 文件管理数据库连接，而不是依赖环境变量注入。

已落地的文件：
- `backend/src/main/resources/application.yml`
- `backend/src/main/resources/db.properties`
- `backend/src/main/resources/db.properties.example`

其中：
- `application.yml` 负责 Spring Boot 主配置
- `db.properties` 负责数据库连接参数
- `db.properties.example` 作为模板提供给不同环境复制使用

推荐做法：
1. 仓库中保留 `db.properties.example`
2. 开发、测试、生产各自提供真实 `db.properties`
3. 真实密码不进入版本控制

这样更适合你的部署方式，也避免生产环境无法依赖环境变量的问题。

## 当前状态

Phase 1 已经达到：
- 可编译
- 可构建
- 后端可启动
- 管理员登录链路可跑通
- 健康检查接口可用
- 前后端基础联通可用

后续 Phase 将继续补文章管理、分类管理、详情展示与编辑体验。
