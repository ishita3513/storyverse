package com.storyverse.catalog.repo;

import com.storyverse.catalog.domain.Series;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SeriesRepository extends JpaRepository<Series, Long> {
    Optional<Series> findBySlug(String slug);
    Page<Series> findByStatus(String status, Pageable pageable);
    Page<Series> findByCreatorId(Long creatorId, Pageable pageable);
    List<Series> findByCreatorIdOrderByCreatedAtDesc(Long creatorId);
}
