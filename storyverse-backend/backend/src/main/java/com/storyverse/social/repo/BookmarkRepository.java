package com.storyverse.social.repo;

import com.storyverse.social.domain.SocialEntities.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    Optional<Bookmark> findByUserIdAndSeriesId(Long userId, Long seriesId);
    List<Bookmark> findByUserId(Long userId);
}
