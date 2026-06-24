package com.storyverse.contests.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "contest_winners")
public class ContestWinner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "contest_id", nullable = false)
    private Long contestId;

    @Column(name = "submission_id", nullable = false)
    private Long submissionId;

    @Column(nullable = false)
    private int rank;

    @Column(name = "coins_awarded", nullable = false)
    private int coinsAwarded = 0;

    @Column(name = "awarded_at", nullable = false, updatable = false)
    private Instant awardedAt = Instant.now();
}
