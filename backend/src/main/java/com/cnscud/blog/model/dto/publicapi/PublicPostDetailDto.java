package com.cnscud.blog.model.dto.publicapi;

import java.time.LocalDateTime;
import java.util.List;

public record PublicPostDetailDto(
    Long id,
    String slug,
    String title,
    String description,
    String author,
    LocalDateTime publishedAt,
    long viewCount,
    List<String> categories,
    List<String> tags,
    String markdownContent,
    PublicAdjacentPostDto previousPost,
    PublicAdjacentPostDto nextPost
) {
}
