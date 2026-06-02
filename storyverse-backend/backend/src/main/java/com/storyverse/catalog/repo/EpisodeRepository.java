package com.storyverse.catalog.repo;

import com.storyverse.catalog.domain.Episode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EpisodeRepository extends JpaRepository<Episode, Long> {
    List<Episode> findBySeriesIdOrderByNumberDesc(Long seriesId);
    long countBySeriesId(Long seriesId);
}
