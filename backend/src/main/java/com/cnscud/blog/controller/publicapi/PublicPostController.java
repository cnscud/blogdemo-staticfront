package com.cnscud.blog.controller.publicapi;

import com.cnscud.blog.model.dto.publicapi.PublicPostDetailDto;
import com.cnscud.blog.model.dto.publicapi.PublicPostListItemDto;
import com.cnscud.blog.service.publicapi.PublicPostService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/posts")
public class PublicPostController {
    private final PublicPostService publicPostService;

    public PublicPostController(PublicPostService publicPostService) {
        this.publicPostService = publicPostService;
    }

    @GetMapping
    public List<PublicPostListItemDto> homePosts(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "15") int size
    ) {
        return publicPostService.getHomePosts(sanitizePage(page), sanitizeSize(size));
    }

    @GetMapping("/category/{slug}")
    public List<PublicPostListItemDto> categoryPosts(
        @PathVariable String slug,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "15") int size
    ) {
        return publicPostService.getPostsByCategory(slug, sanitizePage(page), sanitizeSize(size));
    }

    @GetMapping("/archive/{year}")
    public List<PublicPostListItemDto> archivePosts(
        @PathVariable String year,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "15") int size
    ) {
        if (!year.matches("\\d{4}")) {
            return List.of();
        }
        int parsedYear = Integer.parseInt(year);
        if (parsedYear < 1970 || parsedYear > 9999) {
            return List.of();
        }
        return publicPostService.getPostsByYear(parsedYear, sanitizePage(page), sanitizeSize(size));
    }

    @GetMapping("/{slug}")
    public PublicPostDetailDto postDetail(@PathVariable String slug) {
        PublicPostDetailDto detail = publicPostService.getPostDetail(slug);
        if (detail == null) {
            throw new PublicPostNotFoundException();
        }
        return detail;
    }

    private int sanitizePage(int page) {
        return Math.max(page, 1);
    }

    private int sanitizeSize(int size) {
        return Math.min(Math.max(size, 1), 100);
    }

    @ResponseStatus(HttpStatus.NOT_FOUND)
    private static class PublicPostNotFoundException extends RuntimeException {
    }
}
