package com.cnscud.blog.controller.admin;

import com.cnscud.blog.service.admin.AdminCustomLinkService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/links")
public class AdminCustomLinkController {
    private final AdminCustomLinkService adminCustomLinkService;

    public AdminCustomLinkController(AdminCustomLinkService adminCustomLinkService) {
        this.adminCustomLinkService = adminCustomLinkService;
    }

    @GetMapping
    public List<LinkItem> listLinks() {
        return adminCustomLinkService.listLinks();
    }

    @PutMapping
    public List<LinkItem> updateLinks(@RequestBody List<LinkItem> links) {
        return adminCustomLinkService.updateLinks(links);
    }

    public record LinkItem(
        String label,
        String url,
        int sortOrder,
        boolean openInNewTab
    ) {
    }
}
