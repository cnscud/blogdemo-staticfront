package com.cnscud.blog.controller.admin;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class AdminPostControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/admin/posts"))
            .andExpect(status().isForbidden());
    }

    @Test
    void shouldListPostsWhenAuthenticated() throws Exception {
        mockMvc.perform(get("/api/admin/posts").with(user("admin")))
            .andExpect(status().isOk());
    }

    @Test
    void shouldReadExistingPost() throws Exception {
        mockMvc.perform(get("/api/admin/posts/1").with(user("admin")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.status").isNotEmpty());
    }

    @Test
    void shouldCreateDraftPost() throws Exception {
        String slug = "draft-post-" + UUID.randomUUID();

        mockMvc.perform(post("/api/admin/posts")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "slug": "%s",
                      "title": "草稿文章",
                      "description": "草稿描述",
                      "author": "admin",
                      "status": "draft",
                      "categories": ["MySQL"],
                      "tags": ["草稿"],
                      "markdownContent": "# 草稿"
                    }
                    """.formatted(slug)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("draft"))
            .andExpect(jsonPath("$.slug").value(slug));
    }

    @Test
    void shouldRejectPublishedPostWithoutSlug() throws Exception {
        mockMvc.perform(post("/api/admin/posts")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "缺少 slug",
                      "author": "admin",
                      "status": "published",
                      "markdownContent": "# content"
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.message").value("slug is required for published posts"));
    }

    @Test
    void shouldUpdateExistingPost() throws Exception {
        mockMvc.perform(put("/api/admin/posts/1")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "slug": "about-this-blog",
                      "title": "关于这个博客（已更新）",
                      "description": "更新后的描述",
                      "author": "Yunfei",
                      "status": "published",
                      "categories": ["MySQL"],
                      "tags": ["Markdown"],
                      "markdownContent": "# updated"
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("关于这个博客（已更新）"));
    }

    @Test
    void shouldDeleteExistingPost() throws Exception {
        String slug = "delete-me-" + UUID.randomUUID();

        MvcResult createResult = mockMvc.perform(post("/api/admin/posts")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "slug": "%s",
                      "title": "待删除文章",
                      "description": "待删除",
                      "author": "admin",
                      "status": "draft",
                      "categories": [],
                      "tags": [],
                      "markdownContent": "# delete"
                    }
                    """.formatted(slug)))
            .andExpect(status().isCreated())
            .andReturn();

        JsonNode body = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long id = body.get("id").asLong();

        mockMvc.perform(delete("/api/admin/posts/" + id).with(user("admin")))
            .andExpect(status().isNoContent());
    }
}
