package com.cnscud.blog.controller.admin;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AdminImageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldListImagesWhenAuthenticated() throws Exception {
        mockMvc.perform(get("/api/admin/images").with(user("admin")))
            .andExpect(status().isOk());
    }

    @Test
    void shouldUploadImage() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
            "file",
            "demo.png",
            "image/png",
            "fake-image-content".getBytes()
        );

        mockMvc.perform(multipart("/api/admin/images")
                .file(file)
                .with(user("admin")))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.url").value(org.hamcrest.Matchers.startsWith("/uploads/")))
            .andExpect(jsonPath("$.markdown").value(org.hamcrest.Matchers.containsString("![图片]")));
    }
}
