package com.storyverse.catalog.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.storyverse.catalog.dto.CatalogDtos.*;
import com.storyverse.catalog.service.CatalogService;
import com.storyverse.common.AppExceptions.NotFoundException;
import com.storyverse.security.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        value = CatalogController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, UserDetailsServiceAutoConfiguration.class}
)
class CatalogControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockBean CatalogService catalog;
    @MockBean JwtService jwtService;

    @AfterEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    private static RequestPostProcessor authenticated() {
        return request -> {
            var ctx = SecurityContextHolder.createEmptyContext();
            ctx.setAuthentication(new UsernamePasswordAuthenticationToken(1L, null, List.of()));
            SecurityContextHolder.setContext(ctx);
            return request;
        };
    }

    private static SeriesView seriesView(Long id, String title) {
        return new SeriesView(id, 1L, title, "slug", "Synopsis", null, "FANTASY",
                "ONGOING", "4.5", 1000L, 100, false, 5L);
    }

    private static EpisodeView episodeView(Long id, int number, String title) {
        return new EpisodeView(id, 1L, number, title, "PUBLISHED", null, false, null, 0, 500L);
    }

    // ── GET /series ──────────────────────────────────────────────────────────

    @Test
    void list_returns200_withSeriesList() throws Exception {
        when(catalog.list(eq("trending"), eq(0), eq(20)))
                .thenReturn(List.of(seriesView(1L, "Epic Story")));

        mvc.perform(get("/api/v1/series"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].title").value("Epic Story"))
                .andExpect(jsonPath("$.data[0].id").value(1));
    }

    @Test
    void list_returnsEmpty_whenNoSeries() throws Exception {
        when(catalog.list(any(), anyInt(), anyInt())).thenReturn(List.of());

        mvc.perform(get("/api/v1/series?sort=latest"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());
    }

    // ── GET /series/{id} ─────────────────────────────────────────────────────

    @Test
    void get_returns200_forExistingSeries() throws Exception {
        when(catalog.get(1L)).thenReturn(seriesView(1L, "Epic Story"));

        mvc.perform(get("/api/v1/series/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Epic Story"))
                .andExpect(jsonPath("$.data.episodeCount").value(5));
    }

    @Test
    void get_returns404_whenSeriesNotFound() throws Exception {
        when(catalog.get(99L)).thenThrow(new NotFoundException("series not found"));

        mvc.perform(get("/api/v1/series/99"))
                .andExpect(status().isNotFound());
    }

    // ── GET /series/{id}/episodes ─────────────────────────────────────────────

    @Test
    void episodes_returns200_withEpisodeList() throws Exception {
        when(catalog.episodes(1L))
                .thenReturn(List.of(episodeView(1L, 1, "Pilot"), episodeView(2L, 2, "Rise")));

        mvc.perform(get("/api/v1/series/1/episodes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.data[0].title").value("Pilot"))
                .andExpect(jsonPath("$.data[1].number").value(2));
    }

    @Test
    void episodes_returns404_whenSeriesNotFound() throws Exception {
        when(catalog.episodes(99L)).thenThrow(new NotFoundException("series not found"));

        mvc.perform(get("/api/v1/series/99/episodes"))
                .andExpect(status().isNotFound());
    }

    // ── POST /series ──────────────────────────────────────────────────────────

    @Test
    void create_returns200_withNewSeries() throws Exception {
        when(catalog.create(eq(1L), any())).thenReturn(seriesView(10L, "New Series"));

        mvc.perform(post("/api/v1/series")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new CreateSeriesRequest("New Series", "A synopsis", null, false))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("New Series"));
    }

    @Test
    void create_returns400_whenTitleIsBlank() throws Exception {
        mvc.perform(post("/api/v1/series")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new CreateSeriesRequest("", "A synopsis", null, false))))
                .andExpect(status().isBadRequest());
    }

    // ── POST /series/{id}/episodes ────────────────────────────────────────────

    @Test
    void addEpisode_returns200_withNewEpisode() throws Exception {
        when(catalog.addEpisode(eq(1L), any())).thenReturn(episodeView(20L, 3, "Chapter One"));

        mvc.perform(post("/api/v1/series/1/episodes")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new CreateEpisodeRequest("Chapter One", 3, false, 0))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.number").value(3))
                .andExpect(jsonPath("$.data.title").value("Chapter One"))
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));
    }

    @Test
    void addEpisode_returns400_whenTitleIsBlank() throws Exception {
        mvc.perform(post("/api/v1/series/1/episodes")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new CreateEpisodeRequest("", 1, false, 0))))
                .andExpect(status().isBadRequest());
    }

    // ── PATCH /episodes/{id} ──────────────────────────────────────────────────

    @Test
    void publish_returns200_withPublishedStatus() throws Exception {
        when(catalog.publish(eq(1L), eq("PUBLISHED"), isNull()))
                .thenReturn(episodeView(1L, 1, "Pilot"));

        mvc.perform(patch("/api/v1/episodes/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"PUBLISHED\",\"publishAt\":null}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));
    }

    @Test
    void publish_returns200_withScheduledStatusAndTime() throws Exception {
        String publishAt = "2026-07-01T00:00:00Z";
        when(catalog.publish(eq(1L), eq("SCHEDULED"), eq(Instant.parse(publishAt))))
                .thenReturn(new EpisodeView(1L, 1L, 1, "Pilot", "SCHEDULED",
                        Instant.parse(publishAt), false, null, 0, 0L));

        mvc.perform(patch("/api/v1/episodes/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SCHEDULED\",\"publishAt\":\"" + publishAt + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SCHEDULED"));
    }
}
