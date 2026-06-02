package com.storyverse.social.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

public class SocialEntities {

    @Getter @Setter
    @Entity
    @Table(name = "follows",
            uniqueConstraints = @UniqueConstraint(columnNames = {"follower_id", "creator_id"}))
    public static class Follow {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "follower_id", nullable = false) private Long followerId;
        @Column(name = "creator_id", nullable = false) private Long creatorId;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();
    }

    @Getter @Setter
    @Entity
    @Table(name = "bookmarks",
            uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "series_id"}))
    public static class Bookmark {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false) private Long userId;
        @Column(name = "series_id", nullable = false) private Long seriesId;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();
    }

    @Getter @Setter
    @Entity
    @Table(name = "likes",
            uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "target_type", "target_id"}))
    public static class Like {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false) private Long userId;
        @Column(name = "target_type", nullable = false) private String targetType; // SERIES | EPISODE | COMMENT
        @Column(name = "target_id", nullable = false) private Long targetId;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();
    }

    @Getter @Setter
    @Entity
    @Table(name = "comments")
    public static class Comment {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "user_id", nullable = false) private Long userId;
        @Column(name = "episode_id", nullable = false) private Long episodeId;
        @Column(name = "parent_id") private Long parentId;
        @Column(nullable = false, columnDefinition = "text") private String body;
        @Column(name = "like_count", nullable = false) private int likeCount = 0;
        @Column(name = "created_at", nullable = false) private Instant createdAt = Instant.now();
    }
}
