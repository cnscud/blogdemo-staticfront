package com.cnscud.blog.model.dto.admin;

import java.time.LocalDateTime;
import java.util.List;

public record AdminPostListItemDto(
    Long id,
    String slug,
    String title,
    String status,
    List<String> categories,
    List<String> tags,
    LocalDateTime publishedAt,
    LocalDateTime updatedAt
) {
}
