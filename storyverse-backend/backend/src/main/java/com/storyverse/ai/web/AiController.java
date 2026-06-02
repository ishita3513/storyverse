package com.storyverse.ai.web;

import com.storyverse.common.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * AI surface. In production these delegate to a model provider / internal
 * embedding + recsys services. Stubbed here with representative response shapes.
 */
@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    public record DescribeRequest(String title, String context) {}
    public record TagsRequest(String content) {}

    @PostMapping("/describe")
    public ApiResponse<Map<String, String>> describe(@RequestBody DescribeRequest req) {
        String t = req.title() == null ? "Your series" : req.title();
        return ApiResponse.ok(Map.of("synopsis",
                t + " is a genre-bending story of ambition, loss, and the people who refuse to "
                        + "disappear. (AI-generated draft — edit before publishing.)"));
    }

    @PostMapping("/tags")
    public ApiResponse<List<String>> tags(@RequestBody TagsRequest req) {
        return ApiResponse.ok(List.of("action", "drama", "weekly", "top-rated", "completed-arc"));
    }

    @PostMapping("/thumbnail")
    public ApiResponse<List<String>> thumbnail(@RequestBody Map<String, Object> body) {
        return ApiResponse.ok(List.of("crop-center", "crop-hero-panel", "crop-character-closeup"));
    }

    @PostMapping("/translate")
    public ApiResponse<Map<String, String>> translate(@RequestBody Map<String, Object> body) {
        return ApiResponse.ok(Map.of("status", "QUEUED",
                "locale", String.valueOf(body.getOrDefault("locale", "es"))));
    }

    @GetMapping("/recommendations")
    public ApiResponse<List<Long>> recommendations() {
        return ApiResponse.ok(List.of(1L, 4L, 7L, 2L, 9L));
    }
}
