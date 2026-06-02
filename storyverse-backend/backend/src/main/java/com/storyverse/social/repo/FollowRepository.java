package com.storyverse.social.repo;

import com.storyverse.social.domain.SocialEntities.Follow;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FollowRepository extends JpaRepository<Follow, Long> {
    Optional<Follow> findByFollowerIdAndCreatorId(Long followerId, Long creatorId);
    long countByCreatorId(Long creatorId);
}
