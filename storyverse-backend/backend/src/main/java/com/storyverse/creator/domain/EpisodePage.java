package com.storyverse.creator.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "episode_pages")
public class EpisodePage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "episode_id", nullable = false)
    private Long episodeId;

    /** V1 schema uses page_index, not page_number */
    @Column(name = "page_index", nullable = false)
    private int pageIndex;

    @Column(name = "image_url", nullable = false, columnDefinition = "text")
    private String imageUrl;

    /** Added in V3 migration */
    @Column(name = "minio_key")
    private String minioKey;

    /** Added in V3 migration */
    @Column(name = "created_at")
    private Instant createdAt = Instant.now();
}
