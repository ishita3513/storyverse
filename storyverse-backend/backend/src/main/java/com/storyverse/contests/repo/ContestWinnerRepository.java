package com.storyverse.contests.repo;

import com.storyverse.contests.domain.ContestWinner;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContestWinnerRepository extends JpaRepository<ContestWinner, Long> {
    List<ContestWinner> findByContestIdOrderByRankAsc(Long contestId);
}
