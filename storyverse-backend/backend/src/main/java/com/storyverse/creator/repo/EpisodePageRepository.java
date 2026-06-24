package com.storyverse.creator.repo;

import com.storyverse.creator.domain.EpisodePage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EpisodePageRepository extends JpaRepository<EpisodePage, Long> {
    List<EpisodePage> findByEpisodeIdOrderByPageIndexAsc(Long episodeId);
    int countByEpisodeId(Long episodeId);
}
