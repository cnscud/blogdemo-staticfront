package com.cnscud.blog.controller.publicapi;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class PublicPostControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldReturnHomePosts() throws Exception {
        mockMvc.perform(get("/api/public/posts"))
            .andExpect(status().isOk());
    }

    @Test
    void shouldReturnCategoryPosts() throws Exception {
        mockMvc.perform(get("/api/public/posts/category/mysql"))
            .andExpect(status().isOk());
    }

    @Test
    void shouldReturnArchivePosts() throws Exception {
        mockMvc.perform(get("/api/public/posts/archive/2026"))
            .andExpect(status().isOk());
    }

    @Test
    void shouldReturnPostDetail() throws Exception {
        mockMvc.perform(get("/api/public/posts/about-this-blog"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.slug").value("about-this-blog"))
            .andExpect(jsonPath("$.markdownContent").isNotEmpty())
            .andExpect(jsonPath("$.categories").isArray())
            .andExpect(jsonPath("$.nextPost.slug").value("mysql-index-notes"));
    }

    @Test
    void shouldReturnNotFoundForMissingPostDetail() throws Exception {
        mockMvc.perform(get("/api/public/posts/missing-post"))
            .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturnLastPostWithoutNextPost() throws Exception {
        mockMvc.perform(get("/api/public/posts/markdown-rendering-showcase"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.slug").value("markdown-rendering-showcase"))
            .andExpect(jsonPath("$.viewCount").isNumber())
            .andExpect(jsonPath("$.previousPost.slug").value("mysql-index-notes"))
            .andExpect(jsonPath("$.nextPost").doesNotExist());
    }
}
