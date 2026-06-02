package com.storyverse.feed.web;

import com.storyverse.catalog.dto.CatalogDtos.SeriesView;
import com.storyverse.catalog.service.CatalogService;
import com.storyverse.common.ApiResponse;

import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Feed assembly. In production this delegates to the recommendation service
 * (candidate generation + ranking). Here it composes rows from the catalog.
 */
@RestController
@RequestMapping("/api/v1/feed")
public class FeedController {

    private final CatalogService catalog;

    public FeedController(CatalogService catalog) {
        this.catalog = catalog;
    }

    public record Row(String key, String title, List<SeriesView> items) {}

    @GetMapping("/home")
    public ApiResponse<Map<String, Object>> home() {
        List<SeriesView> trending = catalog.list("trending", 0, 10);
        List<SeriesView> latest = catalog.list("latest", 0, 10);
        List<SeriesView> top = catalog.list("top", 0, 10);

        List<Row> rows = List.of(
                new Row("trending", "Trending Now", trending),
                new Row("new_episodes", "New Episodes", latest),
                new Row("top_rated", "Top Rated", top)
        );
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("hero", trending.isEmpty() ? null : trending.get(0));
        body.put("rows", rows);
        return ApiResponse.ok(body);
    }

    @GetMapping("/trending")
    public ApiResponse<List<SeriesView>> trending() {
        return ApiResponse.ok(catalog.list("trending", 0, 20));
    }
}
