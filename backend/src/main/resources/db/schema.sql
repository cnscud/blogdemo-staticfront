create table if not exists admin_user (
    id bigint primary key auto_increment,
    username varchar(64) not null unique,
    password_hash varchar(255) not null,
    created_at datetime not null,
    updated_at datetime not null
);

create table if not exists post (
    id bigint primary key auto_increment,
    slug varchar(255) null unique,
    title varchar(255) not null,
    author varchar(128) not null,
    status varchar(32) not null default 'draft',
    published_at datetime null,
    description varchar(500) null,
    markdown_content longtext not null,
    view_count bigint not null default 0,
    created_at datetime not null,
    updated_at datetime not null
);

create table if not exists category (
    id bigint primary key auto_increment,
    name varchar(128) not null,
    slug varchar(128) not null unique,
    created_at datetime not null,
    updated_at datetime not null
);

create table if not exists post_category (
    id bigint primary key auto_increment,
    post_id bigint not null,
    category_id bigint not null,
    unique key uk_post_category (post_id, category_id),
    constraint fk_post_category_post foreign key (post_id) references post(id),
    constraint fk_post_category_category foreign key (category_id) references category(id)
);

create table if not exists post_tag (
    id bigint primary key auto_increment,
    post_id bigint not null,
    tag_name varchar(128) not null,
    created_at datetime not null,
    unique key uk_post_tag (post_id, tag_name),
    constraint fk_post_tag_post foreign key (post_id) references post(id)
);

create table if not exists site_config (
    id bigint primary key auto_increment,
    site_name varchar(255) not null,
    site_description varchar(500) null,
    about_post_id bigint null,
    custom_links_json json not null,
    site_visit_count bigint not null default 0,
    filing_text varchar(255) null,
    filing_url varchar(500) null,
    created_at datetime not null,
    updated_at datetime not null,
    constraint fk_site_config_about_post foreign key (about_post_id) references post(id)
);
