package com.storyverse.contests.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public class ContestDtos {

    public record ContestView(
            Long id, String title, String description, String rules, String badgeLabel,
            int prizePoolCoins, String status, Instant startTime, Instant endTime,
            long submissionCount, Long createdBy, Instant createdAt) {}

    public record SubmissionView(
            Long id, Long contestId, Long creatorId, Long seriesId,
            String seriesTitle, String coverUrl, int voteCount,
            boolean votedByMe, Instant submittedAt) {}

    public record WinnerView(int rank, Long submissionId, String seriesTitle, int coinsAwarded) {}

    public record ContestDetailView(ContestView contest, List<SubmissionView> submissions, List<WinnerView> winners) {}

    public record CreateContestRequest(
            @NotBlank String title,
            String description,
            String rules,
            String badgeLabel,
            int prizePoolCoins,
            @NotNull Instant startTime,
            @NotNull Instant endTime) {}

    public record SubmitRequest(@NotNull Long seriesId) {}

    public record VoteResult(boolean voted, int voteCount) {}
}
