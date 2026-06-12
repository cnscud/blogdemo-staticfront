package com.cnscud.blog.service.admin;

import com.cnscud.blog.controller.admin.AdminCustomLinkController.LinkItem;
import com.cnscud.blog.mapper.SiteConfigMapper;
import com.cnscud.blog.model.entity.SiteConfig;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AdminCustomLinkService {
    private final SiteConfigMapper siteConfigMapper;
    private final ObjectMapper objectMapper;

    public AdminCustomLinkService(SiteConfigMapper siteConfigMapper, ObjectMapper objectMapper) {
        this.siteConfigMapper = siteConfigMapper;
        this.objectMapper = objectMapper;
    }

    public List<LinkItem> listLinks() {
        SiteConfig config = loadOrCreate();
        return parseLinks(config.getCustomLinksJson());
    }

    public List<LinkItem> updateLinks(List<LinkItem> links) {
        SiteConfig config = loadOrCreate();
        config.setCustomLinksJson(writeLinks(links));
        config.setUpdatedAt(LocalDateTime.now());
        siteConfigMapper.updateById(config);
        return parseLinks(config.getCustomLinksJson());
    }

    private List<LinkItem> parseLinks(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<List<LinkItem>>() {});
        } catch (Exception exception) {
            throw new IllegalStateException("failed to parse custom links", exception);
        }
    }

    private String writeLinks(List<LinkItem> links) {
        try {
            return objectMapper.writeValueAsString(links);
        } catch (Exception exception) {
            throw new IllegalStateException("failed to write custom links", exception);
        }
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
        created.setSiteVisitCount(0L);
        created.setCreatedAt(LocalDateTime.now());
        created.setUpdatedAt(LocalDateTime.now());
        siteConfigMapper.insert(created);
        return siteConfigMapper.selectById(created.getId());
    }
}
