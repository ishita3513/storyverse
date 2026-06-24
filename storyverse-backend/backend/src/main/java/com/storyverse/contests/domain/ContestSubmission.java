package com.storyverse.contests.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "contest_submissions",
       uniqueConstraints = @UniqueConstraint(columnNames = {"contest_id", "series_id"}))
public class ContestSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "contest_id", nullable = false)
    private Long contestId;

    @Column(name = "creator_id", nullable = false)
    private Long creatorId;

    @Column(name = "series_id", nullable = false)
    private Long seriesId;

    @Column(name = "vote_count", nullable = false)
    private int voteCount = 0;

    @Column(name = "submitted_at", nullable = false, updatable = false)
    private Instant submittedAt = Instant.now();
}
