package com.cnscud.blog.model.dto.publicapi;

public record PublicNavLinkDto(
    String label,
    String url,
    int sortOrder,
    boolean openInNewTab
) {
}
