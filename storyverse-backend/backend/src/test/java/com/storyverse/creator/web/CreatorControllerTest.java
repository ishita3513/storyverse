package com.storyverse.creator.web;

import com.storyverse.security.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        value = CreatorController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, UserDetailsServiceAutoConfiguration.class}
)
class CreatorControllerTest {

    @Autowired MockMvc mvc;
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

    // ── GET /creator/analytics ────────────────────────────────────────────────

    @Test
    void analytics_returns200_withDefaultRange() throws Exception {
        mvc.perform(get("/api/v1/creator/analytics").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.creatorId").value(1))
                .andExpect(jsonPath("$.data.range").value("30d"))
                .andExpect(jsonPath("$.data.revenueCents").value(842000))
                .andExpect(jsonPath("$.data.subscribers").value(12840))
                .andExpect(jsonPath("$.data.reads").value(1400000))
                .andExpect(jsonPath("$.data.ratingAvg").value(4.8));
    }

    @Test
    void analytics_returns200_withCustomRange() throws Exception {
        mvc.perform(get("/api/v1/creator/analytics?range=7d").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.range").value("7d"));
    }

    @Test
    void analytics_includesSeriesChartData() throws Exception {
        mvc.perform(get("/api/v1/creator/analytics").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.series.length()").value(7))
                .andExpect(jsonPath("$.data.series[0].d").value("Mon"));
    }

    @Test
    void analytics_includesRevenueSources() throws Exception {
        mvc.perform(get("/api/v1/creator/analytics").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.revenueSources.length()").value(4))
                .andExpect(jsonPath("$.data.revenueSources[0].name").value("Subscriptions"));
    }

    // ── GET /creator/subscribers ──────────────────────────────────────────────

    @Test
    void subscribers_returns200_withSubscriberData() throws Exception {
        mvc.perform(get("/api/v1/creator/subscribers").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").value(12840))
                .andExpect(jsonPath("$.data.active").value(12100))
                .andExpect(jsonPath("$.data.new30d").value(812))
                .andExpect(jsonPath("$.data.churned30d").value(96));
    }

    // ── GET /creator/revenue ──────────────────────────────────────────────────

    @Test
    void revenue_returns200_withRevenueData() throws Exception {
        mvc.perform(get("/api/v1/creator/revenue").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.balanceCents").value(318400))
                .andExpect(jsonPath("$.data.lifetimeCents").value(4120000))
                .andExpect(jsonPath("$.data.commissionRate").value(0.20))
                .andExpect(jsonPath("$.data.nextPayout").value("2026-06-15"));
    }
}
