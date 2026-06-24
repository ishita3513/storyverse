package com.storyverse.contests.service;

import com.storyverse.auth.domain.User;
import com.storyverse.auth.repo.UserRepository;
import com.storyverse.catalog.domain.Series;
import com.storyverse.catalog.repo.SeriesRepository;
import com.storyverse.common.AppExceptions.*;
import com.storyverse.contests.domain.*;
import com.storyverse.contests.dto.ContestDtos.*;
import com.storyverse.contests.repo.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ContestService {

    private final ContestRepository contestRepo;
    private final ContestSubmissionRepository submissionRepo;
    private final ContestVoteRepository voteRepo;
    private final ContestWinnerRepository winnerRepo;
    private final SeriesRepository seriesRepo;
    private final UserRepository userRepo;

    public ContestService(ContestRepository contestRepo,
                          ContestSubmissionRepository submissionRepo,
                          ContestVoteRepository voteRepo,
                          ContestWinnerRepository winnerRepo,
                          SeriesRepository seriesRepo,
                          UserRepository userRepo) {
        this.contestRepo = contestRepo;
        this.submissionRepo = submissionRepo;
        this.voteRepo = voteRepo;
        this.winnerRepo = winnerRepo;
        this.seriesRepo = seriesRepo;
        this.userRepo = userRepo;
    }

    @Transactional(readOnly = true)
    public List<ContestView> list(String status) {
        List<Contest> contests = (status == null || status.isBlank())
                ? contestRepo.findAllByOrderByStartTimeDesc()
                : contestRepo.findByStatusOrderByStartTimeDesc(status.toUpperCase());
        return contests.stream().map(this::toView).toList();
    }

    @Transactional(readOnly = true)
    public ContestDetailView get(Long id, Long viewerUserId) {
        Contest contest = contestRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Contest not found"));
        List<SubmissionView> submissions = submissionRepo
                .findByContestIdOrderByVoteCountDesc(id)
                .stream()
                .map(s -> toSubmissionView(s, viewerUserId))
                .toList();
        List<WinnerView> winners = winnerRepo.findByContestIdOrderByRankAsc(id)
                .stream()
                .map(this::toWinnerView)
                .toList();
        return new ContestDetailView(toView(contest), submissions, winners);
    }

    @Transactional
    public ContestView create(Long adminId, CreateContestRequest req) {
        if (!req.endTime().isAfter(req.startTime())) {
            throw new BadRequestException("end_time must be after start_time");
        }
        Contest c = new Contest();
        c.setTitle(req.title());
        c.setDescription(req.description());
        c.setRules(req.rules());
        c.setBadgeLabel(req.badgeLabel());
        c.setPrizePoolCoins(req.prizePoolCoins());
        c.setStartTime(req.startTime());
        c.setEndTime(req.endTime());
        c.setCreatedBy(adminId);
        c.setStatus("UPCOMING");
        return toView(contestRepo.save(c));
    }

    @Transactional
    public SubmissionView submit(Long contestId, Long creatorId, Long seriesId) {
        Contest contest = contestRepo.findById(contestId)
                .orElseThrow(() -> new NotFoundException("Contest not found"));
        if (!"ACTIVE".equals(contest.getStatus()) && !"UPCOMING".equals(contest.getStatus())) {
            throw new BadRequestException("Contest is not accepting submissions");
        }
        Series series = seriesRepo.findById(seriesId)
                .orElseThrow(() -> new NotFoundException("Series not found"));
        if (!series.getCreatorId().equals(creatorId)) {
            throw new UnauthorizedException("You do not own this series");
        }
        if (submissionRepo.findByContestIdAndSeriesId(contestId, seriesId).isPresent()) {
            throw new ConflictException("This series is already submitted to the contest");
        }
        ContestSubmission sub = new ContestSubmission();
        sub.setContestId(contestId);
        sub.setCreatorId(creatorId);
        sub.setSeriesId(seriesId);
        return toSubmissionView(submissionRepo.save(sub), creatorId);
    }

    @Transactional
    public VoteResult toggleVote(Long submissionId, Long userId) {
        ContestSubmission sub = submissionRepo.findById(submissionId)
                .orElseThrow(() -> new NotFoundException("Submission not found"));
        Contest contest = contestRepo.findById(sub.getContestId())
                .orElseThrow(() -> new NotFoundException("Contest not found"));
        if ("COMPLETED".equals(contest.getStatus())) {
            throw new BadRequestException("Voting is closed for this contest");
        }
        Optional<ContestVote> existing = voteRepo.findByUserIdAndSubmissionId(userId, submissionId);
        if (existing.isPresent()) {
            voteRepo.delete(existing.get());
            sub.setVoteCount(Math.max(0, sub.getVoteCount() - 1));
            submissionRepo.save(sub);
            return new VoteResult(false, sub.getVoteCount());
        } else {
            ContestVote vote = new ContestVote();
            vote.setUserId(userId);
            vote.setSubmissionId(submissionId);
            voteRepo.save(vote);
            sub.setVoteCount(sub.getVoteCount() + 1);
            submissionRepo.save(sub);
            return new VoteResult(true, sub.getVoteCount());
        }
    }

    @Transactional
    public ContestDetailView close(Long contestId) {
        Contest contest = contestRepo.findById(contestId)
                .orElseThrow(() -> new NotFoundException("Contest not found"));
        if ("COMPLETED".equals(contest.getStatus())) {
            throw new BadRequestException("Contest is already completed");
        }
        List<ContestSubmission> ranked = submissionRepo.findByContestIdOrderByVoteCountDesc(contestId);
        int totalPrize = contest.getPrizePoolCoins();
        // Distribute prize: 50% to 1st, 30% to 2nd, 20% to 3rd
        int[] shares = {50, 30, 20};
        for (int i = 0; i < Math.min(ranked.size(), 3); i++) {
            ContestSubmission sub = ranked.get(i);
            int coins = (int) (totalPrize * shares[i] / 100.0);
            ContestWinner winner = new ContestWinner();
            winner.setContestId(contestId);
            winner.setSubmissionId(sub.getId());
            winner.setRank(i + 1);
            winner.setCoinsAwarded(coins);
            winnerRepo.save(winner);
            // Credit coins to creator
            userRepo.findById(sub.getCreatorId()).ifPresent(user -> {
                user.setCoinBalance(user.getCoinBalance() + coins);
                userRepo.save(user);
            });
        }
        contest.setStatus("COMPLETED");
        contestRepo.save(contest);
        return get(contestId, null);
    }

    private ContestView toView(Contest c) {
        long subCount = submissionRepo.findByContestIdOrderByVoteCountDesc(c.getId()).size();
        return new ContestView(c.getId(), c.getTitle(), c.getDescription(), c.getRules(),
                c.getBadgeLabel(), c.getPrizePoolCoins(), c.getStatus(),
                c.getStartTime(), c.getEndTime(), subCount, c.getCreatedBy(), c.getCreatedAt());
    }

    private SubmissionView toSubmissionView(ContestSubmission s, Long viewerUserId) {
        Series series = seriesRepo.findById(s.getSeriesId()).orElse(null);
        String seriesTitle = series != null ? series.getTitle() : "Unknown";
        String coverUrl = series != null ? series.getCoverUrl() : null;
        boolean votedByMe = viewerUserId != null &&
                voteRepo.findByUserIdAndSubmissionId(viewerUserId, s.getId()).isPresent();
        return new SubmissionView(s.getId(), s.getContestId(), s.getCreatorId(), s.getSeriesId(),
                seriesTitle, coverUrl, s.getVoteCount(), votedByMe, s.getSubmittedAt());
    }

    private WinnerView toWinnerView(ContestWinner w) {
        ContestSubmission sub = submissionRepo.findById(w.getSubmissionId()).orElse(null);
        Series series = sub != null ? seriesRepo.findById(sub.getSeriesId()).orElse(null) : null;
        String title = series != null ? series.getTitle() : "Unknown";
        return new WinnerView(w.getRank(), w.getSubmissionId(), title, w.getCoinsAwarded());
    }
}
