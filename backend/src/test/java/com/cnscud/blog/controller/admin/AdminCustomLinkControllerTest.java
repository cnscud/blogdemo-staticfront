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
class AdminCustomLinkControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldListCustomLinks() throws Exception {
        mockMvc.perform(put("/api/admin/links")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    [
                      {
                        "label": "GitHub",
                        "url": "https://github.com/yunfeihuang",
                        "sortOrder": 10,
                        "openInNewTab": true
                      }
                    ]
                    """))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/links").with(user("admin")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].label").value("GitHub"));
    }

    @Test
    void shouldUpdateCustomLinks() throws Exception {
        mockMvc.perform(put("/api/admin/links")
                .with(user("admin"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    [
                      {
                        "label": "GitHub",
                        "url": "https://github.com/yunfeihuang",
                        "sortOrder": 10,
                        "openInNewTab": true
                      },
                      {
                        "label": "blog.cnscud.com",
                        "url": "https://blog.cnscud.com",
                        "sortOrder": 20,
                        "openInNewTab": true
                      }
                    ]
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].label").value("GitHub"))
            .andExpect(jsonPath("$[1].label").value("blog.cnscud.com"));
    }
}
