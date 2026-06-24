package com.storyverse.contests.repo;

import com.storyverse.contests.domain.ContestVote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ContestVoteRepository extends JpaRepository<ContestVote, Long> {
    Optional<ContestVote> findByUserIdAndSubmissionId(Long userId, Long submissionId);
}
