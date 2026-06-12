package com.cnscud.blog.controller.admin;

import com.cnscud.blog.service.admin.AdminSiteConfigService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/site-config")
public class AdminSiteConfigController {
    private final AdminSiteConfigService adminSiteConfigService;

    public AdminSiteConfigController(AdminSiteConfigService adminSiteConfigService) {
        this.adminSiteConfigService = adminSiteConfigService;
    }

    @GetMapping
    public SiteConfigResponse getSiteConfig() {
        return adminSiteConfigService.getSiteConfig();
    }

    @PutMapping
    public SiteConfigResponse updateSiteConfig(@RequestBody SiteConfigCommand command) {
        return adminSiteConfigService.updateSiteConfig(command);
    }

    public record SiteConfigCommand(
        String siteName,
        String siteDescription,
        Long aboutPostId,
        String filingText,
        String filingUrl
    ) {
    }

    public record AboutOption(Long id, String title, String status) {
    }

    public record SiteConfigResponse(
        String siteName,
        String siteDescription,
        Long aboutPostId,
        String filingText,
        String filingUrl,
        boolean aboutReferenceInvalid,
        List<AboutOption> aboutOptions
    ) {
    }
}
