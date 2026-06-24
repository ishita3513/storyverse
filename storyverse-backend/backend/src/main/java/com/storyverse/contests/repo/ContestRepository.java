package com.storyverse.contests.repo;

import com.storyverse.contests.domain.Contest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContestRepository extends JpaRepository<Contest, Long> {
    List<Contest> findByStatusOrderByStartTimeDesc(String status);
    List<Contest> findAllByOrderByStartTimeDesc();
}
