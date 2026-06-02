package com.storyverse.feed.web;

import com.storyverse.catalog.dto.CatalogDtos.SeriesView;
import com.storyverse.catalog.service.CatalogService;
import com.storyverse.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        value = FeedController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, UserDetailsServiceAutoConfiguration.class}
)
class FeedControllerTest {

    @Autowired MockMvc mvc;
    @MockBean CatalogService catalog;
    @MockBean JwtService jwtService;

    private static SeriesView seriesView(Long id, String title) {
        return new SeriesView(id, 1L, title, "slug", "Synopsis", null, "FANTASY",
                "ONGOING", "4.5", 1000L, 100, false, 5L);
    }

    // ── GET /feed/home ────────────────────────────────────────────────────────

    @Test
    void home_returns200_withHeroAndRows() throws Exception {
        SeriesView trending1 = seriesView(1L, "Trending A");
        SeriesView trending2 = seriesView(2L, "Trending B");
        when(catalog.list("trending", 0, 10)).thenReturn(List.of(trending1, trending2));
        when(catalog.list("latest", 0, 10)).thenReturn(List.of(seriesView(3L, "Latest A")));
        when(catalog.list("top", 0, 10)).thenReturn(List.of(seriesView(4L, "Top A")));

        mvc.perform(get("/api/v1/feed/home"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hero.title").value("Trending A"))
                .andExpect(jsonPath("$.data.rows.length()").value(3))
                .andExpect(jsonPath("$.data.rows[0].key").value("trending"))
                .andExpect(jsonPath("$.data.rows[0].title").value("Trending Now"))
                .andExpect(jsonPath("$.data.rows[1].key").value("new_episodes"))
                .andExpect(jsonPath("$.data.rows[2].key").value("top_rated"));
    }

    @Test
    void home_returnsNullHero_whenNoTrendingSeries() throws Exception {
        when(catalog.list("trending", 0, 10)).thenReturn(List.of());
        when(catalog.list("latest", 0, 10)).thenReturn(List.of());
        when(catalog.list("top", 0, 10)).thenReturn(List.of());

        mvc.perform(get("/api/v1/feed/home"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hero").doesNotExist());
    }

    @Test
    void home_callsCatalogForAllThreeSorts() throws Exception {
        when(catalog.list(anyString(), anyInt(), anyInt())).thenReturn(List.of());

        mvc.perform(get("/api/v1/feed/home"))
                .andExpect(status().isOk());

        verify(catalog).list("trending", 0, 10);
        verify(catalog).list("latest", 0, 10);
        verify(catalog).list("top", 0, 10);
    }

    @Test
    void home_rowsContainCorrectItems() throws Exception {
        SeriesView s = seriesView(1L, "Hero Series");
        when(catalog.list("trending", 0, 10)).thenReturn(List.of(s));
        when(catalog.list("latest", 0, 10)).thenReturn(List.of());
        when(catalog.list("top", 0, 10)).thenReturn(List.of());

        mvc.perform(get("/api/v1/feed/home"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.rows[0].items[0].title").value("Hero Series"));
    }

    // ── GET /feed/trending ────────────────────────────────────────────────────

    @Test
    void trending_returns200_withSeriesList() throws Exception {
        when(catalog.list("trending", 0, 20))
                .thenReturn(List.of(seriesView(1L, "Top Trend"), seriesView(2L, "Rising Star")));

        mvc.perform(get("/api/v1/feed/trending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.data[0].title").value("Top Trend"));
    }

    @Test
    void trending_returnsEmpty_whenNoSeries() throws Exception {
        when(catalog.list("trending", 0, 20)).thenReturn(List.of());

        mvc.perform(get("/api/v1/feed/trending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());
    }
}
