package com.storyverse.social.repo;

import com.storyverse.social.domain.SocialEntities.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByEpisodeIdOrderByCreatedAtDesc(Long episodeId);
}
