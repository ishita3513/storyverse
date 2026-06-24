package com.storyverse.creator.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public class CreatorUploadDtos {

    public record PageView(Long id, int pageIndex, String imageUrl) {}

    public record EpisodeWithPagesView(
            Long id, Long seriesId, int number, String title, String status,
            boolean premium, int coinPrice, Instant createdAt, List<PageView> pages) {}

    public record SeriesWithEpisodesView(
            Long id, Long creatorId, String title, String synopsis, String coverUrl,
            String status, long episodeCount, Instant createdAt, List<EpisodeWithPagesView> episodes) {}

    public record SeriesCreateRequest(
            @NotBlank String title,
            String synopsis,
            Long categoryId) {}

    public record SeriesUpdateRequest(String title, String synopsis, Long categoryId) {}

    public record EpisodeCreateRequest(
            @NotBlank String title,
            @NotNull Integer number,
            boolean premium,
            int coinPrice) {}

    public record PublishRequest(@NotBlank String status) {}
}
