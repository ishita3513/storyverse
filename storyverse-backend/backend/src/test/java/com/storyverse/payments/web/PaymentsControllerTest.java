package com.storyverse.payments.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.storyverse.security.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        value = PaymentsController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, UserDetailsServiceAutoConfiguration.class}
)
class PaymentsControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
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

    // ── POST /subscriptions ───────────────────────────────────────────────────

    @Test
    void subscribe_returns200_withCheckoutUrl() throws Exception {
        mvc.perform(post("/api/v1/subscriptions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new PaymentsController.SubscribeRequest(3L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.checkoutUrl").value("https://pay.example/checkout/sub_demo"))
                .andExpect(jsonPath("$.data.tierId").value(3))
                .andExpect(jsonPath("$.data.status").value("PENDING"));
    }

    @Test
    void subscribe_reflectsTierId_inResponse() throws Exception {
        mvc.perform(post("/api/v1/subscriptions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tierId\":7}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tierId").value(7));
    }

    // ── POST /coins/purchase ──────────────────────────────────────────────────

    @Test
    void buyCoins_returns200_withCheckoutUrl() throws Exception {
        mvc.perform(post("/api/v1/coins/purchase")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new PaymentsController.CoinPurchaseRequest("bundle_500"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.checkoutUrl").value("https://pay.example/checkout/coins_demo"))
                .andExpect(jsonPath("$.data.bundleId").value("bundle_500"));
    }

    @Test
    void buyCoins_reflectsBundleId_inResponse() throws Exception {
        mvc.perform(post("/api/v1/coins/purchase")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bundleId\":\"bundle_1000\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bundleId").value("bundle_1000"));
    }

    // ── POST /tips ────────────────────────────────────────────────────────────

    @Test
    void tip_returns200_withOkStatus() throws Exception {
        mvc.perform(post("/api/v1/tips")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new PaymentsController.TipRequest(5L, 100, 10L))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("OK"))
                .andExpect(jsonPath("$.data.creatorId").value(5))
                .andExpect(jsonPath("$.data.coinAmount").value(100));
    }

    // ── POST /episodes/{id}/unlock ────────────────────────────────────────────

    @Test
    void unlock_returns200_withUnlockedTrue() throws Exception {
        mvc.perform(post("/api/v1/episodes/42/unlock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.episodeId").value(42))
                .andExpect(jsonPath("$.data.unlocked").value(true));
    }

    @Test
    void unlock_reflectsEpisodeId_fromPath() throws Exception {
        mvc.perform(post("/api/v1/episodes/99/unlock"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.episodeId").value(99));
    }

    // ── GET /wallet ────────────────────────────────────────────────────────────

    @Test
    void wallet_returns200_withUserBalanceAndId() throws Exception {
        mvc.perform(get("/api/v1/wallet").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.userId").value(1))
                .andExpect(jsonPath("$.data.coinBalance").value(1250));
    }

    // ── POST /webhooks/payments ────────────────────────────────────────────────

    @Test
    void webhook_returns200_withReceivedTrue() throws Exception {
        mvc.perform(post("/api/v1/webhooks/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                Map.of("type", "payment.completed", "amount", 1000))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.received").value(true));
    }

    @Test
    void webhook_returns200_forAnyPayload() throws Exception {
        mvc.perform(post("/api/v1/webhooks/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.received").value(true));
    }
}
