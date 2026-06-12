package com.cnscud.blog.controller;

import com.cnscud.blog.service.MarkdownImportService;
import com.cnscud.blog.service.MarkdownImportService.ImportResult;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/internal/import")
public class ImportController {
    private final MarkdownImportService markdownImportService;

    public ImportController(MarkdownImportService markdownImportService) {
        this.markdownImportService = markdownImportService;
    }

    @PostMapping("/markdown")
    public ImportResult importMarkdown(@RequestBody ImportRequest request) {
        Set<String> existingSlugs = new HashSet<>(request.existingSlugs());
        Set<String> existingTitles = new HashSet<>(request.existingTitles());
        return markdownImportService.importMarkdown(
            request.filename(),
            request.frontmatter(),
            request.markdownContent(),
            existingSlugs,
            existingTitles,
            false,
            true
        );
    }

    public record ImportRequest(
        String filename,
        Map<String, Object> frontmatter,
        String markdownContent,
        Set<String> existingSlugs,
        Set<String> existingTitles
    ) {
    }
}
