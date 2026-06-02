package com.storyverse.reader.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "reading_history",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "episode_id"}))
public class ReadingHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "episode_id", nullable = false)
    private Long episodeId;

    @Column(name = "series_id", nullable = false)
    private Long seriesId;

    @Column(name = "progress_pct", nullable = false)
    private int progressPct = 0;

    @Column(name = "last_read_at", nullable = false)
    private Instant lastReadAt = Instant.now();
}
