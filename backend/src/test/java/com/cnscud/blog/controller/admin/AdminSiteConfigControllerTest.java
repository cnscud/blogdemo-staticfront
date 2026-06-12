package com.cnscud.blog.controller.admin;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AdminSiteConfigControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldReadSiteConfig() throws Exception {
        mockMvc.perform(get("/api/admin/site-config").with(user("admin")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.siteName").isNotEmpty())
            .andExpect(jsonPath("$.aboutOptions").isArray());
    }

    @Test
    void shouldUpdateSiteConfig() throws Exception {
        mockMvc.perform(put("/api/admin/site-config")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "siteName": "数据库版本博客·后台配置",
                      "siteDescription": "新的站点描述",
                      "aboutPostId": 1,
                      "filingText": "新的备案文案"
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.siteName").value("数据库版本博客·后台配置"))
            .andExpect(jsonPath("$.filingText").value("新的备案文案"));
    }
}
