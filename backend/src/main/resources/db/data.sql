insert into admin_user (username, password_hash, created_at, updated_at)
select 'admin', '$2a$10$DOWSDXJ0vwdM7rM3m0bQ5uY4w2D2gMerOExgkt1PyfuzMdudHfX2K', now(), now()
where not exists (
    select 1 from admin_user where username = 'admin'
);

insert into category (name, slug, created_at, updated_at)
select 'MySQL', 'mysql', now(), now()
where not exists (
    select 1 from category where slug = 'mysql'
);

insert into post (slug, title, author, published_at, description, markdown_content, created_at, updated_at)
select
    'about-this-blog',
    '关于这个博客',
    'Yunfei',
    '2026-05-11 10:00:00',
    '这里记录数据库、工程实践与个人技术思考。',
    '# 关于这个博客\n\n这里记录数据库、工程实践与个人技术思考。\n\n内容会围绕 MySQL、后端工程和博客系统实现展开。',
    now(),
    now()
where not exists (
    select 1 from post where slug = 'about-this-blog'
);

insert into post (slug, title, author, published_at, description, markdown_content, created_at, updated_at)
select
    'mysql-index-notes',
    'MySQL 索引学习笔记',
    'Yunfei',
    '2026-05-10 09:30:00',
    '整理 B+Tree、回表与联合索引的理解。',
    '# MySQL 索引学习笔记\n\n整理 B+Tree、回表与联合索引的理解。\n\n也会结合博客项目里的查询场景做例子。',
    now(),
    now()
where not exists (
    select 1 from post where slug = 'mysql-index-notes'
);

insert into post_category (post_id, category_id)
select post.id, category.id
from post, category
where post.slug = 'mysql-index-notes'
  and category.slug = 'mysql'
  and not exists (
    select 1
    from post_category pc
    where pc.post_id = post.id and pc.category_id = category.id
  );

insert into post (slug, title, author, published_at, description, markdown_content, created_at, updated_at)
select
    'markdown-rendering-showcase',
    'Markdown 渲染能力展示',
    'Yunfei',
    '2026-05-09 08:15:00',
    '专门用于验证详情页中的表格、任务列表、代码块、引用和锚点标题渲染。',
    '# Markdown 渲染能力展示\n\n这篇文章专门用于验证详情页中的多种 Markdown 渲染效果。\n\n## 二级标题锚点\n\n普通段落用于确认正文基础排版。这里也包含一个[外部链接](https://example.com/spec)与一个[站内链接](/about)。\n\n> 这是一个引用块，用来确认技术博客里的强调信息不会破坏整体阅读节奏。\n\n### 代码块示例\n\n下面是一段 SQL 代码块：\n\n```sql\nselect id, title, published_at\nfrom post\nwhere published_at is not null\norder by published_at desc;\n```\n\n### 表格示例\n\n| 能力 | 状态 | 说明 |\n|---|---|---|\n| 表格 | 已支持 | 用于技术说明与对比 |\n| 任务列表 | 已支持 | 用于步骤型内容 |\n| 锚点标题 | 已支持 | 用于长文定位 |\n\n### 任务列表示例\n\n- [x] 支持段落与标题\n- [x] 支持代码块\n- [x] 支持表格\n- [ ] 后续再考虑语法高亮\n\n### 图片示例\n\n![山岚占位图](https://blog.cnscud.com/images/bg-m.jpg)\n',
    now(),
    now()
where not exists (
    select 1 from post where slug = 'markdown-rendering-showcase'
);

insert into post_category (post_id, category_id)
select post.id, category.id
from post, category
where post.slug = 'markdown-rendering-showcase'
  and category.slug = 'mysql'
  and not exists (
    select 1
    from post_category pc
    where pc.post_id = post.id and pc.category_id = category.id
  );

insert into site_config (site_name, site_description, about_post_id, custom_links_json, created_at, updated_at)
select '飞云风之谷', '云淡风轻 你还好吗', null, '[]', now(), now()
where not exists (
    select 1 from site_config where id = 1
);

update site_config
set
    site_name = '飞云风之谷',
    site_description = '云淡风轻 你还好吗',
    about_post_id = (select id from post where slug = 'about-this-blog' limit 1),
    custom_links_json = '[]',
    site_visit_count = 0,
    filing_text = '备案信息占位',
    updated_at = now()
where id = 1;
