package com.storyverse.reader.repo;

import com.storyverse.reader.domain.ReadingHistory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReadingHistoryRepository extends JpaRepository<ReadingHistory, Long> {
    Optional<ReadingHistory> findByUserIdAndEpisodeId(Long userId, Long episodeId);
    List<ReadingHistory> findByUserIdOrderByLastReadAtDesc(Long userId, Pageable pageable);
}
