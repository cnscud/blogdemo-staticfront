package com.cnscud.blog.model.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import java.time.LocalDateTime;

@TableName("site_config")
public class SiteConfig {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String siteName;
    private String siteDescription;
    private Long aboutPostId;
    private String customLinksJson;
    private Long siteVisitCount;
    private String filingText;
    private String filingUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSiteName() { return siteName; }
    public void setSiteName(String siteName) { this.siteName = siteName; }
    public String getSiteDescription() { return siteDescription; }
    public void setSiteDescription(String siteDescription) { this.siteDescription = siteDescription; }
    public Long getAboutPostId() { return aboutPostId; }
    public void setAboutPostId(Long aboutPostId) { this.aboutPostId = aboutPostId; }
    public String getCustomLinksJson() { return customLinksJson; }
    public void setCustomLinksJson(String customLinksJson) { this.customLinksJson = customLinksJson; }
    public Long getSiteVisitCount() { return siteVisitCount; }
    public void setSiteVisitCount(Long siteVisitCount) { this.siteVisitCount = siteVisitCount; }
    public String getFilingText() { return filingText; }
    public void setFilingText(String filingText) { this.filingText = filingText; }
    public String getFilingUrl() { return filingUrl; }
    public void setFilingUrl(String filingUrl) { this.filingUrl = filingUrl; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}