package com.storyverse.creator.web;

import com.storyverse.common.ApiResponse;
import com.storyverse.security.CurrentUser;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Creator analytics. In production these are served from rollup tables /
 * the analytics warehouse. Stubbed with representative shapes.
 */
@RestController
@RequestMapping("/api/v1/creator")
public class CreatorController {

    @GetMapping("/analytics")
    public ApiResponse<Map<String, Object>> analytics(@RequestParam(defaultValue = "30d") String range) {
        Long creatorId = CurrentUser.id();
        return ApiResponse.ok(Map.of(
                "creatorId", creatorId,
                "range", range,
                "revenueCents", 842000,
                "subscribers", 12840,
                "reads", 1_400_000,
                "ratingAvg", 4.8,
                "series", List.of(
                        Map.of("d", "Mon", "revenue", 320, "reads", 12000),
                        Map.of("d", "Tue", "revenue", 410, "reads", 18000),
                        Map.of("d", "Wed", "revenue", 380, "reads", 15000),
                        Map.of("d", "Thu", "revenue", 560, "reads", 24000),
                        Map.of("d", "Fri", "revenue", 720, "reads", 38000),
                        Map.of("d", "Sat", "revenue", 690, "reads", 34000),
                        Map.of("d", "Sun", "revenue", 540, "reads", 26000)),
                "revenueSources", List.of(
                        Map.of("name", "Subscriptions", "pct", 48),
                        Map.of("name", "Tips", "pct", 24),
                        Map.of("name", "Coins", "pct", 18),
                        Map.of("name", "Merch", "pct", 10))));
    }

    @GetMapping("/subscribers")
    public ApiResponse<Map<String, Object>> subscribers() {
        return ApiResponse.ok(Map.of("total", 12840, "active", 12100, "new30d", 812, "churned30d", 96));
    }

    @GetMapping("/revenue")
    public ApiResponse<Map<String, Object>> revenue() {
        return ApiResponse.ok(Map.of(
                "balanceCents", 318400,
                "lifetimeCents", 4_120_000,
                "commissionRate", 0.20,
                "nextPayout", "2026-06-15"));
    }
}
