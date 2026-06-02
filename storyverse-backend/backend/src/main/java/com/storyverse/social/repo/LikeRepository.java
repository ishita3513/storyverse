package com.storyverse.social.repo;

import com.storyverse.social.domain.SocialEntities.Like;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LikeRepository extends JpaRepository<Like, Long> {
    Optional<Like> findByUserIdAndTargetTypeAndTargetId(Long userId, String type, Long id);
    long countByTargetTypeAndTargetId(String type, Long id);
}
