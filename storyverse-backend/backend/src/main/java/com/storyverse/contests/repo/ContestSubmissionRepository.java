package com.storyverse.contests.repo;

import com.storyverse.contests.domain.ContestSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContestSubmissionRepository extends JpaRepository<ContestSubmission, Long> {
    List<ContestSubmission> findByContestIdOrderByVoteCountDesc(Long contestId);
    Optional<ContestSubmission> findByContestIdAndSeriesId(Long contestId, Long seriesId);
    boolean existsByContestIdAndCreatorId(Long contestId, Long creatorId);
}
