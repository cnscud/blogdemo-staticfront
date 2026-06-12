package com.cnscud.blog.model.dto.admin;

import java.time.LocalDateTime;
import java.util.List;

public record AdminPostDetailDto(
    Long id,
    String slug,
    String title,
    String description,
    String author,
    String status,
    List<String> categories,
    List<String> tags,
    String markdownContent,
    LocalDateTime publishedAt,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
}
