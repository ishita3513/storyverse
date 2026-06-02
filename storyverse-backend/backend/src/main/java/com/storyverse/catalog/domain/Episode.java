package com.storyverse.catalog.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "episodes")
public class Episode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "series_id", nullable = false)
    private Long seriesId;

    @Column(nullable = false)
    private int number;

    @Column(nullable = false)
    private String title;

    /** DRAFT | SCHEDULED | PUBLISHED */
    @Column(nullable = false)
    private String status = "DRAFT";

    @Column(name = "publish_at")
    private Instant publishAt;

    @Column(name = "is_premium", nullable = false)
    private boolean premium = false;

    @Column(name = "early_access_until")
    private Instant earlyAccessUntil;

    @Column(name = "coin_price", nullable = false)
    private int coinPrice = 0;

    @Column(name = "view_count", nullable = false)
    private long viewCount = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() { this.updatedAt = Instant.now(); }
}
