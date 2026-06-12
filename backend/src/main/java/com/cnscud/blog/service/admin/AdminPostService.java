package com.cnscud.blog.service.admin;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.cnscud.blog.controller.admin.AdminPostController.AdminPostCommand;
import com.cnscud.blog.mapper.CategoryMapper;
import com.cnscud.blog.mapper.PostCategoryMapper;
import com.cnscud.blog.mapper.PostMapper;
import com.cnscud.blog.mapper.PostTagMapper;
import com.cnscud.blog.model.dto.admin.AdminPostDetailDto;
import com.cnscud.blog.model.dto.admin.AdminPostListItemDto;
import com.cnscud.blog.model.entity.Category;
import com.cnscud.blog.model.entity.Post;
import com.cnscud.blog.model.entity.PostCategory;
import com.cnscud.blog.model.entity.PostTag;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class AdminPostService {
    private final PostMapper postMapper;
    private final CategoryMapper categoryMapper;
    private final PostCategoryMapper postCategoryMapper;
    private final PostTagMapper postTagMapper;

    public AdminPostService(
        PostMapper postMapper,
        CategoryMapper categoryMapper,
        PostCategoryMapper postCategoryMapper,
        PostTagMapper postTagMapper
    ) {
        this.postMapper = postMapper;
        this.categoryMapper = categoryMapper;
        this.postCategoryMapper = postCategoryMapper;
        this.postTagMapper = postTagMapper;
    }

    public List<AdminPostListItemDto> listPosts() {
        List<Post> posts = postMapper.selectList(Wrappers.<Post>lambdaQuery().orderByDesc(Post::getUpdatedAt));
        if (posts.isEmpty()) {
            return List.of();
        }

        Map<Long, List<String>> categories = buildCategoryMap(posts.stream().map(Post::getId).toList());
        Map<Long, List<String>> tags = buildTagMap(posts.stream().map(Post::getId).toList());

        return posts.stream().map(post -> new AdminPostListItemDto(
            post.getId(),
            post.getSlug(),
            post.getTitle(),
            resolveStatus(post),
            categories.getOrDefault(post.getId(), List.of()),
            tags.getOrDefault(post.getId(), List.of()),
            post.getPublishedAt(),
            post.getUpdatedAt()
        )).toList();
    }

    public AdminPostDetailDto getPost(Long id) {
        Post post = postMapper.selectById(id);
        if (post == null) {
            return null;
        }
        return toDetail(post);
    }

    public AdminPostDetailDto createPost(AdminPostCommand command) {
        validateCommand(command, null);
        Post post = new Post();
        applyCommand(post, command);
        LocalDateTime now = LocalDateTime.now();
        post.setCreatedAt(now);
        post.setUpdatedAt(now);
        postMapper.insert(post);
        syncCategories(post.getId(), command.categories());
        syncTags(post.getId(), command.tags());
        return toDetail(postMapper.selectById(post.getId()));
    }

    public AdminPostDetailDto updatePost(Long id, AdminPostCommand command) {
        Post post = postMapper.selectById(id);
        if (post == null) {
            return null;
        }
        validateCommand(command, id);
        applyCommand(post, command);
        post.setUpdatedAt(LocalDateTime.now());
        postMapper.update(
            null,
            Wrappers.<Post>lambdaUpdate()
                .eq(Post::getId, id)
                .set(Post::getSlug, post.getSlug())
                .set(Post::getTitle, post.getTitle())
                .set(Post::getDescription, post.getDescription())
                .set(Post::getAuthor, post.getAuthor())
                .set(Post::getStatus, post.getStatus())
                .set(Post::getMarkdownContent, post.getMarkdownContent())
                .set(Post::getPublishedAt, post.getPublishedAt())
                .set(Post::getUpdatedAt, post.getUpdatedAt())
        );
        syncCategories(id, command.categories());
        syncTags(id, command.tags());
        return toDetail(postMapper.selectById(id));
    }

    public boolean deletePost(Long id) {
        Post post = postMapper.selectById(id);
        if (post == null) {
            return false;
        }
        postCategoryMapper.delete(Wrappers.<PostCategory>lambdaQuery().eq(PostCategory::getPostId, id));
        postTagMapper.delete(Wrappers.<PostTag>lambdaQuery().eq(PostTag::getPostId, id));
        postMapper.deleteById(id);
        return true;
    }

    private void validateCommand(AdminPostCommand command, Long currentId) {
        String status = normalizeStatus(command.status());
        if (command.title() == null || command.title().isBlank()) {
            throw new IllegalArgumentException("title is required");
        }
        if (status.equals("published")) {
            if (command.slug() == null || command.slug().isBlank()) {
                throw new IllegalArgumentException("slug is required for published posts");
            }
            if (command.markdownContent() == null || command.markdownContent().isBlank()) {
                throw new IllegalArgumentException("markdownContent is required for published posts");
            }
        }
        if (command.slug() != null && !command.slug().isBlank()) {
            Post existing = postMapper.selectOne(Wrappers.<Post>lambdaQuery().eq(Post::getSlug, command.slug()));
            if (existing != null && !Objects.equals(existing.getId(), currentId)) {
                throw new IllegalArgumentException("slug already exists");
            }
        }
    }

    private void applyCommand(Post post, AdminPostCommand command) {
        String status = normalizeStatus(command.status());
        post.setSlug(blankToNull(command.slug()));
        post.setTitle(command.title().trim());
        post.setDescription(blankToNull(command.description()));
        post.setAuthor(blankToDefault(command.author(), "admin"));
        post.setMarkdownContent(blankToDefault(command.markdownContent(), ""));
        post.setStatus(status);
        post.setPublishedAt(status.equals("published") ? defaultPublishedAt(post.getPublishedAt()) : null);
    }

    private AdminPostDetailDto toDetail(Post post) {
        Map<Long, List<String>> categories = buildCategoryMap(List.of(post.getId()));
        Map<Long, List<String>> tags = buildTagMap(List.of(post.getId()));
        return new AdminPostDetailDto(
            post.getId(),
            post.getSlug(),
            post.getTitle(),
            post.getDescription(),
            post.getAuthor(),
            resolveStatus(post),
            categories.getOrDefault(post.getId(), List.of()),
            tags.getOrDefault(post.getId(), List.of()),
            post.getMarkdownContent(),
            post.getPublishedAt(),
            post.getCreatedAt(),
            post.getUpdatedAt()
        );
    }

    private Map<Long, List<String>> buildCategoryMap(List<Long> postIds) {
        if (postIds.isEmpty()) {
            return Map.of();
        }
        List<PostCategory> relations = postCategoryMapper.selectList(Wrappers.<PostCategory>lambdaQuery().in(PostCategory::getPostId, postIds));
        if (relations.isEmpty()) {
            return Map.of();
        }
        Set<Long> categoryIds = relations.stream().map(PostCategory::getCategoryId).collect(Collectors.toSet());
        Map<Long, String> categoryNames = categoryMapper.selectList(Wrappers.<Category>lambdaQuery().in(Category::getId, categoryIds)).stream()
            .collect(Collectors.toMap(Category::getId, Category::getName));
        return relations.stream()
            .sorted(Comparator.comparing(PostCategory::getId))
            .collect(Collectors.groupingBy(
                PostCategory::getPostId,
                LinkedHashMap::new,
                Collectors.mapping(relation -> categoryNames.get(relation.getCategoryId()), Collectors.filtering(Objects::nonNull, Collectors.toList()))
            ));
    }

    private Map<Long, List<String>> buildTagMap(List<Long> postIds) {
        if (postIds.isEmpty()) {
            return Map.of();
        }
        List<PostTag> relations = postTagMapper.selectList(Wrappers.<PostTag>lambdaQuery().in(PostTag::getPostId, postIds));
        if (relations.isEmpty()) {
            return Map.of();
        }
        return relations.stream()
            .sorted(Comparator.comparing(PostTag::getId))
            .collect(Collectors.groupingBy(
                PostTag::getPostId,
                LinkedHashMap::new,
                Collectors.mapping(PostTag::getTagName, Collectors.filtering(Objects::nonNull, Collectors.toList()))
            ));
    }

    private void syncTags(Long postId, List<String> names) {
        postTagMapper.delete(Wrappers.<PostTag>lambdaQuery().eq(PostTag::getPostId, postId));
        if (names == null || names.isEmpty()) {
            return;
        }
        Set<String> normalizedNames = names.stream()
            .filter(Objects::nonNull)
            .map(String::trim)
            .filter(name -> !name.isBlank())
            .collect(Collectors.toCollection(java.util.LinkedHashSet::new));
        LocalDateTime now = LocalDateTime.now();
        for (String tagName : normalizedNames) {
            PostTag relation = new PostTag();
            relation.setPostId(postId);
            relation.setTagName(tagName);
            relation.setCreatedAt(now);
            postTagMapper.insert(relation);
        }
    }

    private List<Long> resolveCategoryIds(List<String> names) {
        if (names == null || names.isEmpty()) {
            return List.of();
        }
        List<Long> ids = new ArrayList<>();
        for (String name : names) {
            if (name == null || name.isBlank()) {
                continue;
            }
            Category category = categoryMapper.selectOne(Wrappers.<Category>lambdaQuery().eq(Category::getName, name.trim()));
            if (category != null) {
                ids.add(category.getId());
            }
        }
        return ids;
    }

    private String resolveStatus(Post post) {
        return normalizeStatus(post.getStatus());
    }

    private String normalizeStatus(String status) {
        return "published".equalsIgnoreCase(status) ? "published" : "draft";
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String blankToDefault(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }

    private LocalDateTime defaultPublishedAt(LocalDateTime current) {
        return current != null ? current : LocalDateTime.now();
    }

    private void syncCategories(Long postId, List<String> names) {
        postCategoryMapper.delete(Wrappers.<PostCategory>lambdaQuery().eq(PostCategory::getPostId, postId));
        for (Long categoryId : resolveCategoryIds(names)) {
            PostCategory relation = new PostCategory();
            relation.setPostId(postId);
            relation.setCategoryId(categoryId);
            postCategoryMapper.insert(relation);
        }
    }

}
