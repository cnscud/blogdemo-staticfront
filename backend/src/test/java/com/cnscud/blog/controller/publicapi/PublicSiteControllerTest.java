package com.cnscud.blog.controller.publicapi;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class PublicSiteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldReturnSiteInfo() throws Exception {
        mockMvc.perform(get("/api/public/site"))
            .andExpect(status().isOk());
    }

    @Test
    void shouldReturnCategoryFacets() throws Exception {
        mockMvc.perform(get("/api/public/site/categories"))
            .andExpect(status().isOk());
    }

    @Test
    void shouldReturnArchiveFacets() throws Exception {
        mockMvc.perform(get("/api/public/site/archives"))
            .andExpect(status().isOk());
    }
}
