package com.cnscud.blog.service.publicapi;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.cnscud.blog.mapper.CategoryMapper;
import com.cnscud.blog.mapper.PostCategoryMapper;
import com.cnscud.blog.mapper.PostMapper;
import com.cnscud.blog.mapper.SiteConfigMapper;
import com.cnscud.blog.model.dto.publicapi.PublicAboutDto;
import com.cnscud.blog.model.dto.publicapi.PublicFacetItemDto;
import com.cnscud.blog.model.dto.publicapi.PublicNavLinkDto;
import com.cnscud.blog.model.dto.publicapi.PublicSiteInfoDto;
import com.cnscud.blog.model.entity.Category;
import com.cnscud.blog.model.entity.Post;
import com.cnscud.blog.model.entity.PostCategory;
import com.cnscud.blog.model.entity.SiteConfig;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class PublicSiteService {
    private final SiteConfigMapper siteConfigMapper;
    private final PostMapper postMapper;
    private final PostCategoryMapper postCategoryMapper;
    private final CategoryMapper categoryMapper;
    private final PublicPostService publicPostService;
    private final ObjectMapper objectMapper;

    public PublicSiteService(
        SiteConfigMapper siteConfigMapper,
        PostMapper postMapper,
        PostCategoryMapper postCategoryMapper,
        CategoryMapper categoryMapper,
        PublicPostService publicPostService,
        ObjectMapper objectMapper
    ) {
        this.siteConfigMapper = siteConfigMapper;
        this.postMapper = postMapper;
        this.postCategoryMapper = postCategoryMapper;
        this.categoryMapper = categoryMapper;
        this.publicPostService = publicPostService;
        this.objectMapper = objectMapper;
    }

    public PublicSiteInfoDto getSiteInfo() {
        SiteConfig config = siteConfigMapper.selectOne(
            Wrappers.<SiteConfig>lambdaQuery().orderByDesc(SiteConfig::getId).last("LIMIT 1")
        );
        if (config != null) {
            siteConfigMapper.incrementSiteVisitCount(config.getId());
            config.setSiteVisitCount((config.getSiteVisitCount() == null ? 0L : config.getSiteVisitCount()) + 1);
        }
        Post aboutPost = config == null ? null : publicPostService.getPublishedPostById(config.getAboutPostId());

        return new PublicSiteInfoDto(
            config == null || isBlank(config.getSiteName()) ? "数据库版本博客" : config.getSiteName(),
            config == null || isBlank(config.getSiteDescription()) ? "记录数据库、工程实践与个人技术思考" : config.getSiteDescription(),
            config == null ? null : config.getAboutPostId(),
            config == null || config.getSiteVisitCount() == null ? 0L : config.getSiteVisitCount(),
            config == null || isBlank(config.getFilingText()) ? "备案信息占位" : config.getFilingText(),
            config == null || isBlank(config.getFilingUrl()) ? null : config.getFilingUrl(),
            parseCustomLinks(config == null ? null : config.getCustomLinksJson()),
            aboutPost == null ? null : new PublicAboutDto(
                aboutPost.getId(),
                aboutPost.getTitle(),
                publicPostService.resolveSummary(aboutPost),
                aboutPost.getSlug()
            )
        );
    }

    public List<PublicFacetItemDto> getCategoryFacets() {
        List<Post> posts = postMapper.selectList(
            Wrappers.<Post>lambdaQuery().eq(Post::getStatus, "published")
        );
        if (posts.isEmpty()) {
            return List.of();
        }

        Set<Long> postIds = posts.stream().map(Post::getId).collect(Collectors.toSet());
        List<PostCategory> relations = postCategoryMapper.selectList(
            Wrappers.<PostCategory>lambdaQuery().in(PostCategory::getPostId, postIds)
        );
        if (relations.isEmpty()) {
            return List.of();
        }

        Map<Long, Long> counts = relations.stream().collect(Collectors.groupingBy(
            PostCategory::getCategoryId,
            Collectors.mapping(PostCategory::getPostId, Collectors.collectingAndThen(Collectors.toSet(), set -> (long) set.size()))
        ));
        List<Category> categories = categoryMapper.selectList(
            Wrappers.<Category>lambdaQuery().in(Category::getId, counts.keySet())
        );

        return categories.stream()
            .sorted(Comparator.comparing(Category::getName, String.CASE_INSENSITIVE_ORDER))
            .map(category -> new PublicFacetItemDto(
                category.getSlug(),
                category.getName(),
                counts.getOrDefault(category.getId(), 0L).intValue()
            ))
            .toList();
    }

    public List<PublicFacetItemDto> getArchiveFacets() {
        Map<Integer, Long> counts = postMapper.selectList(
            Wrappers.<Post>lambdaQuery().isNotNull(Post::getPublishedAt)
        ).stream().collect(Collectors.groupingBy(
            post -> post.getPublishedAt().getYear(),
            Collectors.counting()
        ));

        return counts.entrySet().stream()
            .sorted(Map.Entry.<Integer, Long>comparingByKey().reversed())
            .map(entry -> new PublicFacetItemDto(
                String.valueOf(entry.getKey()),
                String.valueOf(entry.getKey()),
                entry.getValue().intValue()
            ))
            .toList();
    }

    public String getAboutContent() {
        SiteConfig config = siteConfigMapper.selectOne(
            Wrappers.<SiteConfig>lambdaQuery().orderByDesc(SiteConfig::getId).last("LIMIT 1")
        );
        if (config == null || config.getAboutPostId() == null) {
            return "";
        }

        Post post = publicPostService.getPublishedPostById(config.getAboutPostId());
        if (post == null || post.getMarkdownContent() == null) {
            return "";
        }
        return post.getMarkdownContent();
    }

    private List<PublicNavLinkDto> parseCustomLinks(String customLinksJson) {
        if (isBlank(customLinksJson)) {
            return List.of();
        }

        try {
            List<Map<String, Object>> items = objectMapper.readValue(customLinksJson, new TypeReference<>() {});
            List<PublicNavLinkDto> links = new ArrayList<>();
            for (Map<String, Object> item : items) {
                String label = stringValue(item.get("label"));
                String url = stringValue(item.get("url"));
                if (label.isBlank() || url.isBlank()) {
                    continue;
                }
                links.add(new PublicNavLinkDto(
                    label,
                    url,
                    intValue(item.get("sortOrder")),
                    booleanValue(item.get("openInNewTab"))
                ));
            }
            links.sort(Comparator.comparingInt(PublicNavLinkDto::sortOrder));
            return links;
        } catch (Exception error) {
            return List.of();
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private String stringValue(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }

    private int intValue(Object value) {
        if (value instanceof Number number) {
            return number.intValue();
        }
        String text = stringValue(value);
        return text.isBlank() ? 0 : Integer.parseInt(text);
    }

    private boolean booleanValue(Object value) {
        if (value instanceof Boolean bool) {
            return bool;
        }
        return Boolean.parseBoolean(stringValue(value));
    }
}
