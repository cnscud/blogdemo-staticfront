package com.cnscud.blog.service.admin;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.cnscud.blog.controller.admin.AdminSiteConfigController.AboutOption;
import com.cnscud.blog.controller.admin.AdminSiteConfigController.SiteConfigCommand;
import com.cnscud.blog.controller.admin.AdminSiteConfigController.SiteConfigResponse;
import com.cnscud.blog.mapper.PostMapper;
import com.cnscud.blog.mapper.SiteConfigMapper;
import com.cnscud.blog.model.entity.Post;
import com.cnscud.blog.model.entity.SiteConfig;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AdminSiteConfigService {
    private final SiteConfigMapper siteConfigMapper;
    private final PostMapper postMapper;

    public AdminSiteConfigService(SiteConfigMapper siteConfigMapper, PostMapper postMapper) {
        this.siteConfigMapper = siteConfigMapper;
        this.postMapper = postMapper;
    }

    public SiteConfigResponse getSiteConfig() {
        SiteConfig config = loadOrCreate();
        return toResponse(config);
    }

    public SiteConfigResponse updateSiteConfig(SiteConfigCommand command) {
        SiteConfig config = loadOrCreate();
        config.setSiteName(command.siteName());
        config.setSiteDescription(command.siteDescription());
        config.setAboutPostId(command.aboutPostId());
        config.setFilingText(command.filingText());
        config.setFilingUrl(command.filingUrl());
        config.setUpdatedAt(LocalDateTime.now());
        siteConfigMapper.updateById(config);
        return toResponse(siteConfigMapper.selectById(config.getId()));
    }

    private SiteConfigResponse toResponse(SiteConfig config) {
        Post aboutPost = config.getAboutPostId() == null ? null : postMapper.selectById(config.getAboutPostId());
        boolean invalid = aboutPost != null && !"published".equalsIgnoreCase(aboutPost.getStatus());
        if (config.getAboutPostId() != null && aboutPost == null) {
            invalid = true;
        }
        List<AboutOption> options = postMapper.selectList(Wrappers.<Post>lambdaQuery().orderByDesc(Post::getUpdatedAt)).stream()
            .map(post -> new AboutOption(post.getId(), post.getTitle(), "published".equalsIgnoreCase(post.getStatus()) ? "published" : "draft"))
            .toList();
        return new SiteConfigResponse(
            config.getSiteName(),
            config.getSiteDescription(),
            config.getAboutPostId(),
            config.getFilingText(),
            config.getFilingUrl(),
            invalid,
            options
        );
    }

    private SiteConfig loadOrCreate() {
        SiteConfig config = siteConfigMapper.selectById(1L);
        if (config != null) {
            return config;
        }
        SiteConfig created = new SiteConfig();
        created.setSiteName("数据库版本博客");
        created.setSiteDescription("记录数据库、工程实践与个人技术思考");
        created.setCustomLinksJson("[]");
        created.setFilingText("备案信息占位");
        created.setFilingUrl(null);
        created.setSiteVisitCount(0L);
        created.setCreatedAt(LocalDateTime.now());
        created.setUpdatedAt(LocalDateTime.now());
        siteConfigMapper.insert(created);
        return siteConfigMapper.selectById(created.getId());
    }
}
