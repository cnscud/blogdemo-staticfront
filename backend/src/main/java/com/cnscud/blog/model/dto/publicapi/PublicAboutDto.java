package com.cnscud.blog.model.dto.publicapi;

public record PublicAboutDto(
    Long postId,
    String title,
    String summary,
    String slug
) {
}
