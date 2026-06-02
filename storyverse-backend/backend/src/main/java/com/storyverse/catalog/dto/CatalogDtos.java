package com.storyverse.catalog.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.Instant;

public class CatalogDtos {

    public record SeriesView(Long id, Long creatorId, String title, String slug, String synopsis,
                             String coverUrl, String genre, String status, String ratingAvg,
                             long viewCount, int likeCount, boolean premium, long episodeCount) {}

    public record EpisodeView(Long id, Long seriesId, int number, String title, String status,
                              Instant publishAt, boolean premium, Instant earlyAccessUntil,
                              int coinPrice, long viewCount) {}

    public record CreateSeriesRequest(@NotBlank String title, String synopsis,
                                      Long categoryId, boolean premium) {}

    public record CreateEpisodeRequest(@NotBlank String title, Integer number,
                                       boolean premium, int coinPrice) {}
}
