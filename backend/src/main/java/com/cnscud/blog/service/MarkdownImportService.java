package com.cnscud.blog.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class MarkdownImportService {

    public ImportResult importMarkdown(String filename, Map<String, Object> frontmatter, String markdownContent, Set<String> existingSlugs, Set<String> existingTitles, boolean publishOnImport, boolean autoCreateCategories) {
        String slug = filename;
        String title = stringValue(frontmatter.get("title"));
        String author = stringValue(frontmatter.get("author"));
        String date = stringValue(frontmatter.get("date"));
        String description = stringValue(frontmatter.get("description"));
        List<String> categories = listValue(frontmatter.get("categories"));
        List<String> tags = listValue(frontmatter.get("tags"));

        List<String> placeholderFilledItems = new ArrayList<>();
        if (title.isBlank()) {
            title = "未命名文章-" + filename;
            placeholderFilledItems.add("title");
        }
        if (author.isBlank()) {
            author = "admin";
            placeholderFilledItems.add("author");
        }
        if (date.isBlank()) {
            date = java.time.LocalDateTime.now().toString();
            placeholderFilledItems.add("date");
        }

        if (existingSlugs.contains(slug) || existingTitles.contains(title)) {
            return new ImportResult(
                0,
                1,
                0,
                List.of("conflict:" + slug),
                placeholderFilledItems,
                Map.of(
                    "slug", slug,
                    "title", title,
                    "author", author,
                    "date", date,
                    "description", description,
                    "categories", categories,
                    "tags", tags,
                    "markdownContent", markdownContent,
                    "status", publishOnImport ? "published" : "draft",
                    "autoCreateCategories", autoCreateCategories
                )
            );
        }

        return new ImportResult(
            1,
            0,
            0,
            List.of(),
            placeholderFilledItems,
            Map.of(
                "slug", slug,
                "title", title,
                "author", author,
                "date", date,
                "description", description,
                "categories", categories,
                "tags", tags,
                "markdownContent", markdownContent,
                "status", publishOnImport ? "published" : "draft",
                "autoCreateCategories", autoCreateCategories
            )
        );
    }

    private String stringValue(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }

    private List<String> listValue(Object value) {
        if (value == null) {
            return List.of();
        }
        if (value instanceof List<?> list) {
            List<String> result = new ArrayList<>();
            for (Object item : list) {
                result.add(String.valueOf(item).trim());
            }
            return result;
        }
        String raw = String.valueOf(value);
        String[] parts = raw.split(",");
        List<String> result = new ArrayList<>();
        for (String part : parts) {
            String trimmed = part.trim();
            if (!trimmed.isEmpty()) {
                result.add(trimmed);
            }
        }
        return result;
    }

    public record ImportResult(
        int successCount,
        int skippedCount,
        int failedCount,
        List<String> conflicts,
        List<String> placeholderFilledItems,
        Map<String, Object> payload
    ) {
    }
}
