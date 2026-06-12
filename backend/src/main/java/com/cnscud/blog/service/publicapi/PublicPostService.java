package com.cnscud.blog.service.publicapi;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.cnscud.blog.mapper.CategoryMapper;
import com.cnscud.blog.mapper.PostCategoryMapper;
import com.cnscud.blog.mapper.PostMapper;
import com.cnscud.blog.mapper.PostTagMapper;
import com.cnscud.blog.model.dto.publicapi.PublicAdjacentPostDto;
import com.cnscud.blog.model.dto.publicapi.PublicPostDetailDto;
import com.cnscud.blog.model.dto.publicapi.PublicPostListItemDto;
import com.cnscud.blog.model.entity.Category;
import com.cnscud.blog.model.entity.Post;
import com.cnscud.blog.model.entity.PostCategory;
import com.cnscud.blog.model.entity.PostTag;
import java.time.DateTimeException;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class PublicPostService {
    private final PostMapper postMapper;
    private final PostCategoryMapper postCategoryMapper;
    private final CategoryMapper categoryMapper;
    private final PostTagMapper postTagMapper;

    public PublicPostService(
        PostMapper postMapper,
        PostCategoryMapper postCategoryMapper,
        CategoryMapper categoryMapper,
        PostTagMapper postTagMapper
    ) {
        this.postMapper = postMapper;
        this.postCategoryMapper = postCategoryMapper;
        this.categoryMapper = categoryMapper;
        this.postTagMapper = postTagMapper;
    }

    public List<PublicPostListItemDto> getHomePosts(int page, int size) {
        return toListItems(fetchPublishedPosts(page, size));
    }

    public List<PublicPostListItemDto> getPostsByCategory(String slug, int page, int size) {
        Category category = categoryMapper.selectOne(
            new LambdaQueryWrapper<Category>().eq(Category::getSlug, slug)
        );
        if (category == null) {
            return List.of();
        }

        List<Long> postIds = postCategoryMapper.selectList(
            new LambdaQueryWrapper<PostCategory>().eq(PostCategory::getCategoryId, category.getId())
        ).stream().map(PostCategory::getPostId).distinct().toList();
        if (postIds.isEmpty()) {
            return List.of();
        }

        return toListItems(fetchPublishedPostsByIds(postIds, page, size));
    }

    public List<PublicPostListItemDto> getPostsByYear(int year, int page, int size) {
        try {
            LocalDateTime start = LocalDateTime.of(year, 1, 1, 0, 0);
            LocalDateTime end = start.plusYears(1);
            List<Post> posts = postMapper.selectList(
                Wrappers.<Post>lambdaQuery()
                    .eq(Post::getStatus, "published")
                    .ge(Post::getPublishedAt, start)
                    .lt(Post::getPublishedAt, end)
                    .orderByDesc(Post::getPublishedAt)
                    .orderByDesc(Post::getId)
            );
            return toListItems(paginate(posts, page, size));
        } catch (DateTimeException error) {
            return List.of();
        }
    }

    public Post getPublishedPostById(Long id) {
        if (id == null) {
            return null;
        }
        return postMapper.selectOne(
            Wrappers.<Post>lambdaQuery()
                .eq(Post::getId, id)
                .eq(Post::getStatus, "published")
                .last("LIMIT 1")
        );
    }

    public PublicPostDetailDto getPostDetail(String slug) {
        Post post = postMapper.selectOne(
            Wrappers.<Post>lambdaQuery()
                .eq(Post::getSlug, slug)
                .eq(Post::getStatus, "published")
                .last("LIMIT 1")
        );
        if (post == null) {
            return null;
        }

        postMapper.incrementViewCount(post.getId());
        long nextViewCount = (post.getViewCount() == null ? 0L : post.getViewCount()) + 1;
        post.setViewCount(nextViewCount);

        Map<Long, List<String>> categoryMap = buildCategoryListMap(List.of(post.getId()));
        Map<Long, List<String>> tagMap = buildTagMap(List.of(post.getId()));
        List<Post> orderedPosts = postMapper.selectList(
            Wrappers.<Post>lambdaQuery()
                .eq(Post::getStatus, "published")
                .orderByDesc(Post::getPublishedAt)
                .orderByDesc(Post::getId)
        );
        int index = -1;
        for (int i = 0; i < orderedPosts.size(); i++) {
            if (orderedPosts.get(i).getId().equals(post.getId())) {
                index = i;
                break;
            }
        }

        PublicAdjacentPostDto previousPost = index > 0 ? toAdjacentPost(orderedPosts.get(index - 1)) : null;
        PublicAdjacentPostDto nextPost = index >= 0 && index + 1 < orderedPosts.size() ? toAdjacentPost(orderedPosts.get(index + 1)) : null;

        return new PublicPostDetailDto(
            post.getId(),
            post.getSlug(),
            post.getTitle(),
            resolveSummary(post),
            post.getAuthor(),
            post.getPublishedAt(),
            nextViewCount,
            categoryMap.getOrDefault(post.getId(), List.of()),
            tagMap.getOrDefault(post.getId(), List.of()),
            post.getMarkdownContent(),
            previousPost,
            nextPost
        );
    }

    private List<Post> fetchPublishedPosts(int page, int size) {
        List<Post> posts = postMapper.selectList(
            Wrappers.<Post>lambdaQuery()
                .eq(Post::getStatus, "published")
                .orderByDesc(Post::getPublishedAt)
                .orderByDesc(Post::getId)
        );
        return paginate(posts, page, size);
    }

    private List<Post> fetchPublishedPostsByIds(List<Long> postIds, int page, int size) {
        List<Post> posts = postMapper.selectList(
            Wrappers.<Post>lambdaQuery()
                .in(Post::getId, postIds)
                .eq(Post::getStatus, "published")
                .orderByDesc(Post::getPublishedAt)
                .orderByDesc(Post::getId)
        );
        return paginate(posts, page, size);
    }

    private List<Post> paginate(List<Post> posts, int page, int size) {
        int safePage = Math.max(page, 1);
        int safeSize = Math.max(size, 1);
        long fromIndex = (long) (safePage - 1) * safeSize;
        if (fromIndex >= posts.size()) {
            return List.of();
        }
        long toIndex = Math.min(fromIndex + safeSize, posts.size());
        return posts.subList((int) fromIndex, (int) toIndex);
    }

    private List<PublicPostListItemDto> toListItems(List<Post> posts) {
        if (posts.isEmpty()) {
            return List.of();
        }

        List<Long> postIds = posts.stream().map(Post::getId).toList();
        Map<Long, List<String>> categoryMap = buildCategoryListMap(postIds);
        Map<Long, List<String>> tagMap = buildTagMap(postIds);

        return posts.stream().map(post -> new PublicPostListItemDto(
            post.getId(),
            post.getSlug(),
            post.getTitle(),
            resolveSummary(post),
            post.getPublishedAt(),
            categoryMap.getOrDefault(post.getId(), List.of()).stream().findFirst().orElse(null),
            tagMap.getOrDefault(post.getId(), List.of())
        )).toList();
    }

    private Map<Long, List<String>> buildCategoryListMap(List<Long> postIds) {
        List<PostCategory> relations = postCategoryMapper.selectList(
            Wrappers.<PostCategory>lambdaQuery().in(PostCategory::getPostId, postIds)
        );
        if (relations.isEmpty()) {
            return Collections.emptyMap();
        }

        Set<Long> categoryIds = relations.stream().map(PostCategory::getCategoryId).collect(Collectors.toSet());
        Map<Long, String> categoryNames = categoryMapper.selectList(
            Wrappers.<Category>lambdaQuery().in(Category::getId, categoryIds)
        ).stream().collect(Collectors.toMap(Category::getId, Category::getName));

        return relations.stream()
            .sorted(Comparator.comparing(PostCategory::getId))
            .collect(Collectors.groupingBy(
                PostCategory::getPostId,
                LinkedHashMap::new,
                Collectors.mapping(
                    relation -> categoryNames.get(relation.getCategoryId()),
                    Collectors.filtering(Objects::nonNull, Collectors.toList())
                )
            ));
    }

    private Map<Long, List<String>> buildTagMap(List<Long> postIds) {
        List<PostTag> relations = postTagMapper.selectList(
            Wrappers.<PostTag>lambdaQuery().in(PostTag::getPostId, postIds)
        );
        if (relations.isEmpty()) {
            return Collections.emptyMap();
        }

        return relations.stream()
            .sorted(Comparator.comparing(PostTag::getId))
            .collect(Collectors.groupingBy(
                PostTag::getPostId,
                LinkedHashMap::new,
                Collectors.mapping(
                    PostTag::getTagName,
                    Collectors.filtering(Objects::nonNull, Collectors.toList())
                )
            ));
    }

    private PublicAdjacentPostDto toAdjacentPost(Post post) {
        return new PublicAdjacentPostDto(post.getSlug(), post.getTitle());
    }

    public String resolveSummary(Post post) {
        if (post.getDescription() != null && !post.getDescription().isBlank()) {
            return post.getDescription().trim();
        }

        String content = post.getMarkdownContent();
        if (content == null || content.isBlank()) {
            return "";
        }

        String plain = content
            .replaceAll("```[\\s\\S]*?```", " ")
            .replaceAll("`([^`]*)`", "$1")
            .replaceAll("!\\[[^\\]]*\\]\\([^)]*\\)", " ")
            .replaceAll("\\[[^\\]]*\\]\\([^)]*\\)", " ")
            .replaceAll("[#>*_~\\-]", " ")
            .replaceAll("\\s+", " ")
            .trim();

        if (plain.length() <= 120) {
            return plain;
        }
        return plain.substring(0, 120).trim() + "…";
    }
}
