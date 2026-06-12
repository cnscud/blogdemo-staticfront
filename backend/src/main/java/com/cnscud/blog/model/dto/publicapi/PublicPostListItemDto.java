package com.cnscud.blog.model.dto.publicapi;

import java.time.LocalDateTime;
import java.util.List;

public record PublicPostListItemDto(
    Long id,
    String slug,
    String title,
    String summary,
    LocalDateTime publishedAt,
    String category,
    List<String> tags
) {
}
