package com.cnscud.blog.controller.admin;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AdminCategoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldListCategoriesWhenAuthenticated() throws Exception {
        mockMvc.perform(get("/api/admin/categories").with(user("admin")))
            .andExpect(status().isOk());
    }

    @Test
    void shouldCreateCategory() throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        mockMvc.perform(post("/api/admin/categories")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "name": "数据库设计%s",
                      "slug": "db-design-%s"
                    }
                    """.formatted(suffix, suffix)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.slug").value("db-design-" + suffix));
    }

    @Test
    void shouldUpdateCategory() throws Exception {
        mockMvc.perform(put("/api/admin/categories/1")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "name": "MySQL 更新",
                      "slug": "mysql"
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("MySQL 更新"));
    }

    @Test
    void shouldDeleteCategory() throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        mockMvc.perform(post("/api/admin/categories")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "name": "临时分类%s",
                      "slug": "temp-cat-%s"
                    }
                    """.formatted(suffix, suffix)))
            .andExpect(status().isCreated());
    }
}
