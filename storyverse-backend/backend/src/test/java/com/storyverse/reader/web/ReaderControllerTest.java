package com.storyverse.reader.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.storyverse.reader.domain.ReadingHistory;
import com.storyverse.reader.repo.ReadingHistoryRepository;
import com.storyverse.security.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        value = ReaderController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, UserDetailsServiceAutoConfiguration.class}
)
class ReaderControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockBean ReadingHistoryRepository historyRepo;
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

    // ── POST /reading/progress ────────────────────────────────────────────────

    @Test
    void saveProgress_returns200_creatingNewEntry() throws Exception {
        when(historyRepo.findByUserIdAndEpisodeId(1L, 5L)).thenReturn(Optional.empty());
        when(historyRepo.save(any())).thenAnswer(inv -> {
            ReadingHistory h = inv.getArgument(0);
            h.setProgressPct(75);
            h.setLastReadAt(Instant.now());
            return h;
        });

        mvc.perform(post("/api/v1/reading/progress")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                Map.of("episodeId", 5, "seriesId", 2, "progressPct", 75))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.episodeId").value(5))
                .andExpect(jsonPath("$.data.progressPct").value(75));
    }

    @Test
    void saveProgress_returns200_updatingExistingEntry() throws Exception {
        ReadingHistory existing = readingHistory(1L, 5L, 2L, 50);
        when(historyRepo.findByUserIdAndEpisodeId(1L, 5L)).thenReturn(Optional.of(existing));
        when(historyRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        mvc.perform(post("/api/v1/reading/progress")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                Map.of("episodeId", 5, "seriesId", 2, "progressPct", 90))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.progressPct").value(90));
    }

    @Test
    void saveProgress_clampsProgress_toHundred() throws Exception {
        when(historyRepo.findByUserIdAndEpisodeId(1L, 5L)).thenReturn(Optional.empty());
        when(historyRepo.save(any())).thenAnswer(inv -> {
            ReadingHistory h = inv.getArgument(0);
            return h;
        });

        mvc.perform(post("/api/v1/reading/progress")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                Map.of("episodeId", 5, "seriesId", 2, "progressPct", 150))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.progressPct").value(100));
    }

    @Test
    void saveProgress_returns400_whenEpisodeIdMissing() throws Exception {
        mvc.perform(post("/api/v1/reading/progress")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seriesId\":2,\"progressPct\":50}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void saveProgress_returns400_whenProgressPctMissing() throws Exception {
        mvc.perform(post("/api/v1/reading/progress")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"episodeId\":5,\"seriesId\":2}"))
                .andExpect(status().isBadRequest());
    }

    // ── GET /reading/history ──────────────────────────────────────────────────

    @Test
    void history_returns200_withHistoryList() throws Exception {
        ReadingHistory h1 = readingHistory(1L, 5L, 2L, 80);
        ReadingHistory h2 = readingHistory(1L, 6L, 2L, 45);
        when(historyRepo.findByUserIdOrderByLastReadAtDesc(eq(1L), any(Pageable.class)))
                .thenReturn(List.of(h1, h2));

        mvc.perform(get("/api/v1/reading/history").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.data[0].episodeId").value(5))
                .andExpect(jsonPath("$.data[0].progressPct").value(80));
    }

    @Test
    void history_returns200_withEmptyList() throws Exception {
        when(historyRepo.findByUserIdOrderByLastReadAtDesc(eq(1L), any(Pageable.class)))
                .thenReturn(List.of());

        mvc.perform(get("/api/v1/reading/history").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());
    }

    @Test
    void history_usesCustomLimit_whenProvided() throws Exception {
        when(historyRepo.findByUserIdOrderByLastReadAtDesc(eq(1L), any(Pageable.class)))
                .thenReturn(List.of());

        mvc.perform(get("/api/v1/reading/history?limit=5").with(authenticated()))
                .andExpect(status().isOk());

        verify(historyRepo).findByUserIdOrderByLastReadAtDesc(eq(1L),
                argThat(p -> p.getPageSize() == 5));
    }

    // ── helpers ───────────────────────────────────────────────────────────────

    private ReadingHistory readingHistory(Long userId, Long episodeId, Long seriesId, int pct) {
        ReadingHistory h = new ReadingHistory();
        h.setUserId(userId);
        h.setEpisodeId(episodeId);
        h.setSeriesId(seriesId);
        h.setProgressPct(pct);
        h.setLastReadAt(Instant.now());
        return h;
    }
}
