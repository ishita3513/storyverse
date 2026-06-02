package com.storyverse.ai.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.storyverse.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        value = AiController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, UserDetailsServiceAutoConfiguration.class}
)
class AiControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockBean JwtService jwtService;

    // ── POST /ai/describe ─────────────────────────────────────────────────────

    @Test
    void describe_returns200_withSynopsisContainingTitle() throws Exception {
        mvc.perform(post("/api/v1/ai/describe")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new AiController.DescribeRequest("Shadow Realm", "A dark fantasy"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.synopsis").value(
                        org.hamcrest.Matchers.containsString("Shadow Realm")));
    }

    @Test
    void describe_returns200_withFallbackTitle_whenTitleIsNull() throws Exception {
        mvc.perform(post("/api/v1/ai/describe")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"context\":\"Some context\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.synopsis").value(
                        org.hamcrest.Matchers.containsString("Your series")));
    }

    @Test
    void describe_includesAiDisclaimer() throws Exception {
        mvc.perform(post("/api/v1/ai/describe")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new AiController.DescribeRequest("Test", null))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.synopsis").value(
                        org.hamcrest.Matchers.containsString("AI-generated draft")));
    }

    // ── POST /ai/tags ─────────────────────────────────────────────────────────

    @Test
    void tags_returns200_withTagList() throws Exception {
        mvc.perform(post("/api/v1/ai/tags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new AiController.TagsRequest("Some episode content..."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(5))
                .andExpect(jsonPath("$.data[0]").value("action"))
                .andExpect(jsonPath("$.data[1]").value("drama"));
    }

    @Test
    void tags_includesTopRatedTag() throws Exception {
        mvc.perform(post("/api/v1/ai/tags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"content\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(
                        org.hamcrest.Matchers.hasItem("top-rated")));
    }

    // ── POST /ai/thumbnail ────────────────────────────────────────────────────

    @Test
    void thumbnail_returns200_withCropOptions() throws Exception {
        mvc.perform(post("/api/v1/ai/thumbnail")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("coverUrl", "http://example.com/cover.jpg"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(3))
                .andExpect(jsonPath("$.data[0]").value("crop-center"))
                .andExpect(jsonPath("$.data[1]").value("crop-hero-panel"))
                .andExpect(jsonPath("$.data[2]").value("crop-character-closeup"));
    }

    // ── POST /ai/translate ────────────────────────────────────────────────────

    @Test
    void translate_returns200_withQueuedStatus() throws Exception {
        mvc.perform(post("/api/v1/ai/translate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("locale", "fr", "episodeId", 1))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("QUEUED"))
                .andExpect(jsonPath("$.data.locale").value("fr"));
    }

    @Test
    void translate_usesDefaultLocale_whenNotProvided() throws Exception {
        mvc.perform(post("/api/v1/ai/translate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"episodeId\":1}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.locale").value("es"));
    }

    // ── GET /ai/recommendations ───────────────────────────────────────────────

    @Test
    void recommendations_returns200_withSeriesIdList() throws Exception {
        mvc.perform(get("/api/v1/ai/recommendations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(5))
                .andExpect(jsonPath("$.data[0]").value(1))
                .andExpect(jsonPath("$.data[1]").value(4));
    }
}
