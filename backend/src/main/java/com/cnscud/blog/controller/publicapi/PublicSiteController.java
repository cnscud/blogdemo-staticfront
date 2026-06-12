package com.cnscud.blog.controller.publicapi;

import com.cnscud.blog.model.dto.publicapi.PublicFacetItemDto;
import com.cnscud.blog.model.dto.publicapi.PublicSiteInfoDto;
import com.cnscud.blog.service.publicapi.PublicSiteService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/site")
public class PublicSiteController {
    private final PublicSiteService publicSiteService;

    public PublicSiteController(PublicSiteService publicSiteService) {
        this.publicSiteService = publicSiteService;
    }

    @GetMapping
    public PublicSiteInfoDto siteInfo() {
        return publicSiteService.getSiteInfo();
    }

    @GetMapping("/categories")
    public List<PublicFacetItemDto> categories() {
        return publicSiteService.getCategoryFacets();
    }

    @GetMapping("/archives")
    public List<PublicFacetItemDto> archives() {
        return publicSiteService.getArchiveFacets();
    }

    @GetMapping("/about")
    public Map<String, String> about() {
        return Map.of("content", publicSiteService.getAboutContent());
    }
}
