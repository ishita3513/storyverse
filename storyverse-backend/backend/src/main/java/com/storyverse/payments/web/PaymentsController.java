package com.storyverse.payments.web;

import com.storyverse.common.ApiResponse;
import com.storyverse.security.CurrentUser;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Payments surface. In production these create provider checkout sessions
 * (Stripe-style), verify webhooks, and write the transaction/coin ledgers.
 * Stubbed here with representative shapes.
 */
@RestController
@RequestMapping("/api/v1")
public class PaymentsController {

    public record SubscribeRequest(Long tierId) {}
    public record CoinPurchaseRequest(String bundleId) {}
    public record TipRequest(Long creatorId, Integer coinAmount, Long episodeId) {}

    @PostMapping("/subscriptions")
    public ApiResponse<Map<String, Object>> subscribe(@RequestBody SubscribeRequest req) {
        return ApiResponse.ok(Map.of("checkoutUrl", "https://pay.example/checkout/sub_demo",
                "tierId", req.tierId(), "status", "PENDING"));
    }

    @PostMapping("/coins/purchase")
    public ApiResponse<Map<String, Object>> buyCoins(@RequestBody CoinPurchaseRequest req) {
        return ApiResponse.ok(Map.of("checkoutUrl", "https://pay.example/checkout/coins_demo",
                "bundleId", req.bundleId()));
    }

    @PostMapping("/tips")
    public ApiResponse<Map<String, Object>> tip(@RequestBody TipRequest req) {
        return ApiResponse.ok(Map.of("status", "OK", "creatorId", req.creatorId(),
                "coinAmount", req.coinAmount()));
    }

    @PostMapping("/episodes/{id}/unlock")
    public ApiResponse<Map<String, Object>> unlock(@PathVariable Long id) {
        return ApiResponse.ok(Map.of("episodeId", id, "unlocked", true));
    }

    @GetMapping("/wallet")
    public ApiResponse<Map<String, Object>> wallet() {
        return ApiResponse.ok(Map.of("userId", CurrentUser.id(), "coinBalance", 1250));
    }

    /** Provider -> server webhook (signature verification omitted in stub). */
    @PostMapping("/webhooks/payments")
    public ApiResponse<Object> webhook(@RequestBody Map<String, Object> payload) {
        return ApiResponse.ok(Map.of("received", true));
    }
}
