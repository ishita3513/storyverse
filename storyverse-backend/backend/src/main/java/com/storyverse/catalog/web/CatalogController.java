package com.storyverse.catalog.web;

import com.storyverse.catalog.dto.CatalogDtos.*;
import com.storyverse.catalog.service.CatalogService;
import com.storyverse.common.ApiResponse;
import com.storyverse.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class CatalogController {

    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/series")
    public ApiResponse<List<SeriesView>> list(
            @RequestParam(defaultValue = "trending") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(catalog.list(sort, page, size));
    }

    @GetMapping("/series/{id}")
    public ApiResponse<SeriesView> get(@PathVariable Long id) {
        return ApiResponse.ok(catalog.get(id));
    }

    @GetMapping("/series/{id}/episodes")
    public ApiResponse<List<EpisodeView>> episodes(@PathVariable Long id) {
        return ApiResponse.ok(catalog.episodes(id));
    }

    @PostMapping("/series")
    public ApiResponse<SeriesView> create(@Valid @RequestBody CreateSeriesRequest req) {
        return ApiResponse.ok(catalog.create(CurrentUser.id(), req));
    }

    @PostMapping("/series/{id}/episodes")
    public ApiResponse<EpisodeView> addEpisode(@PathVariable Long id,
                                               @Valid @RequestBody CreateEpisodeRequest req) {
        return ApiResponse.ok(catalog.addEpisode(id, req));
    }

    /** Body: { "status": "PUBLISHED" | "SCHEDULED" | "DRAFT", "publishAt": "ISO-8601" } */
    @PatchMapping("/episodes/{id}")
    public ApiResponse<EpisodeView> publish(@PathVariable Long id,
                                            @RequestBody PublishRequest req) {
        Instant at = req.publishAt() != null ? Instant.parse(req.publishAt()) : null;
        return ApiResponse.ok(catalog.publish(id, req.status(), at));
    }

    public record PublishRequest(String status, String publishAt) {}
}
