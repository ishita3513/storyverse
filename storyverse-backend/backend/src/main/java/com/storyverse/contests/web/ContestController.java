package com.storyverse.contests.web;

import com.storyverse.common.ApiResponse;
import com.storyverse.contests.dto.ContestDtos.*;
import com.storyverse.contests.service.ContestService;
import com.storyverse.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/contests")
public class ContestController {

    private final ContestService contestService;

    public ContestController(ContestService contestService) {
        this.contestService = contestService;
    }

    @GetMapping
    public ApiResponse<List<ContestView>> list(@RequestParam(required = false) String status) {
        return ApiResponse.ok(contestService.list(status));
    }

    @GetMapping("/{id}")
    public ApiResponse<ContestDetailView> get(@PathVariable Long id) {
        Long viewerId = CurrentUser.idOrNull();
        return ApiResponse.ok(contestService.get(id, viewerId));
    }

    @PostMapping
    public ApiResponse<ContestView> create(@Valid @RequestBody CreateContestRequest req) {
        return ApiResponse.ok(contestService.create(CurrentUser.id(), req));
    }

    @PostMapping("/{id}/submissions")
    public ApiResponse<SubmissionView> submit(@PathVariable Long id,
                                              @Valid @RequestBody SubmitRequest req) {
        return ApiResponse.ok(contestService.submit(id, CurrentUser.id(), req.seriesId()));
    }

    @PostMapping("/submissions/{submissionId}/vote")
    public ApiResponse<VoteResult> vote(@PathVariable Long submissionId) {
        return ApiResponse.ok(contestService.toggleVote(submissionId, CurrentUser.id()));
    }

    @PostMapping("/{id}/close")
    public ApiResponse<ContestDetailView> close(@PathVariable Long id) {
        return ApiResponse.ok(contestService.close(id));
    }
}
