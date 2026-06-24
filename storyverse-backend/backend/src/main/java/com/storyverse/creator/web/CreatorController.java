package com.storyverse.creator.web;

import com.storyverse.common.ApiResponse;
import com.storyverse.creator.dto.CreatorUploadDtos.*;
import com.storyverse.creator.service.CreatorUploadService;
import com.storyverse.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * Creator analytics (stubbed) + full series/episode upload studio.
 */
@RestController
@RequestMapping("/api/v1/creator")
public class CreatorController {

    private final CreatorUploadService uploadService;

    public CreatorController(CreatorUploadService uploadService) {
        this.uploadService = uploadService;
    }

    // ── Analytics stubs ──────────────────────────────────────────────────────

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

    // ── Upload Studio ─────────────────────────────────────────────────────────

    @GetMapping("/my-series")
    public ApiResponse<List<SeriesWithEpisodesView>> mySeries() {
        return ApiResponse.ok(uploadService.mySeries(CurrentUser.id()));
    }

    @GetMapping("/series/{id}")
    public ApiResponse<SeriesWithEpisodesView> seriesDetail(@PathVariable Long id) {
        return ApiResponse.ok(uploadService.getSeriesDetail(id, CurrentUser.id()));
    }

    @PostMapping("/series")
    public ApiResponse<SeriesWithEpisodesView> createSeries(@Valid @RequestBody SeriesCreateRequest req) {
        return ApiResponse.ok(uploadService.createSeries(CurrentUser.id(), req));
    }

    @PatchMapping("/series/{id}")
    public ApiResponse<SeriesWithEpisodesView> updateSeries(@PathVariable Long id,
                                                             @RequestBody SeriesUpdateRequest req) {
        return ApiResponse.ok(uploadService.updateSeries(id, CurrentUser.id(), req));
    }

    @PostMapping("/series/{id}/cover")
    public ApiResponse<SeriesWithEpisodesView> uploadCover(@PathVariable Long id,
                                                            @RequestParam("file") MultipartFile file) {
        return ApiResponse.ok(uploadService.uploadCover(id, CurrentUser.id(), file));
    }

    @PatchMapping("/series/{id}/publish")
    public ApiResponse<SeriesWithEpisodesView> publishSeries(@PathVariable Long id,
                                                              @Valid @RequestBody PublishRequest req) {
        return ApiResponse.ok(uploadService.publishSeries(id, CurrentUser.id(), req.status()));
    }

    @PostMapping("/series/{id}/episodes")
    public ApiResponse<EpisodeWithPagesView> addEpisode(@PathVariable Long id,
                                                         @Valid @RequestBody EpisodeCreateRequest req) {
        return ApiResponse.ok(uploadService.addEpisode(id, CurrentUser.id(), req));
    }

    @PostMapping("/episodes/{id}/pages")
    public ApiResponse<List<PageView>> uploadPages(@PathVariable Long id,
                                                    @RequestParam("files") List<MultipartFile> files) {
        return ApiResponse.ok(uploadService.uploadPages(id, CurrentUser.id(), files));
    }

    @DeleteMapping("/episodes/pages/{pageId}")
    public ApiResponse<Map<String, Boolean>> deletePage(@PathVariable Long pageId) {
        uploadService.deletePage(pageId, CurrentUser.id());
        return ApiResponse.ok(Map.of("deleted", true));
    }
}
