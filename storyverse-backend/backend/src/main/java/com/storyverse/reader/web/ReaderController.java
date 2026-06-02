package com.storyverse.reader.web;

import com.storyverse.common.ApiResponse;
import com.storyverse.reader.domain.ReadingHistory;
import com.storyverse.reader.repo.ReadingHistoryRepository;
import com.storyverse.security.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reading")
public class ReaderController {

    private final ReadingHistoryRepository historyRepo;

    public ReaderController(ReadingHistoryRepository historyRepo) {
        this.historyRepo = historyRepo;
    }

    public record ProgressRequest(@NotNull Long episodeId, @NotNull Long seriesId,
                                  @NotNull Integer progressPct) {}

    public record HistoryView(Long episodeId, Long seriesId, int progressPct, Instant lastReadAt) {}

    @PostMapping("/progress")
    @Transactional
    public ApiResponse<HistoryView> saveProgress(@Valid @RequestBody ProgressRequest req) {
        Long userId = CurrentUser.id();
        ReadingHistory h = historyRepo.findByUserIdAndEpisodeId(userId, req.episodeId())
                .orElseGet(() -> {
                    ReadingHistory n = new ReadingHistory();
                    n.setUserId(userId);
                    n.setEpisodeId(req.episodeId());
                    n.setSeriesId(req.seriesId());
                    return n;
                });
        h.setProgressPct(Math.max(0, Math.min(100, req.progressPct())));
        h.setLastReadAt(Instant.now());
        ReadingHistory saved = historyRepo.save(h);
        return ApiResponse.ok(toView(saved));
    }

    @GetMapping("/history")
    @Transactional(readOnly = true)
    public ApiResponse<List<HistoryView>> history(@RequestParam(defaultValue = "30") int limit) {
        Long userId = CurrentUser.id();
        List<HistoryView> out = historyRepo
                .findByUserIdOrderByLastReadAtDesc(userId, PageRequest.of(0, limit))
                .stream().map(this::toView).toList();
        return ApiResponse.ok(out);
    }

    private HistoryView toView(ReadingHistory h) {
        return new HistoryView(h.getEpisodeId(), h.getSeriesId(), h.getProgressPct(), h.getLastReadAt());
    }
}
