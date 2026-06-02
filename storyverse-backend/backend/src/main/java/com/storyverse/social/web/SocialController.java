package com.storyverse.social.web;

import com.storyverse.common.ApiResponse;
import com.storyverse.security.CurrentUser;
import com.storyverse.social.domain.SocialEntities.*;
import com.storyverse.social.repo.BookmarkRepository;
import com.storyverse.social.repo.CommentRepository;
import com.storyverse.social.repo.FollowRepository;
import com.storyverse.social.repo.LikeRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SocialController {

    private final FollowRepository follows;
    private final BookmarkRepository bookmarks;
    private final LikeRepository likes;
    private final CommentRepository comments;

    public SocialController(FollowRepository follows, BookmarkRepository bookmarks,
                            LikeRepository likes, CommentRepository comments) {
        this.follows = follows;
        this.bookmarks = bookmarks;
        this.likes = likes;
        this.comments = comments;
    }

    // ---- Follows ----
    @PostMapping("/follows/{creatorId}")
    @Transactional
    public ApiResponse<Object> follow(@PathVariable Long creatorId) {
        Long uid = CurrentUser.id();
        if (follows.findByFollowerIdAndCreatorId(uid, creatorId).isEmpty()) {
            Follow f = new Follow();
            f.setFollowerId(uid);
            f.setCreatorId(creatorId);
            follows.save(f);
        }
        return ApiResponse.ok(java.util.Map.of("following", true,
                "followerCount", follows.countByCreatorId(creatorId)));
    }

    @DeleteMapping("/follows/{creatorId}")
    @Transactional
    public ApiResponse<Object> unfollow(@PathVariable Long creatorId) {
        Long uid = CurrentUser.id();
        follows.findByFollowerIdAndCreatorId(uid, creatorId).ifPresent(follows::delete);
        return ApiResponse.ok(java.util.Map.of("following", false));
    }

    // ---- Bookmarks ----
    @PostMapping("/bookmarks/{seriesId}")
    @Transactional
    public ApiResponse<Object> bookmark(@PathVariable Long seriesId) {
        Long uid = CurrentUser.id();
        boolean exists = bookmarks.findByUserIdAndSeriesId(uid, seriesId).isPresent();
        if (exists) {
            bookmarks.findByUserIdAndSeriesId(uid, seriesId).ifPresent(bookmarks::delete);
            return ApiResponse.ok(java.util.Map.of("bookmarked", false));
        }
        Bookmark b = new Bookmark();
        b.setUserId(uid);
        b.setSeriesId(seriesId);
        bookmarks.save(b);
        return ApiResponse.ok(java.util.Map.of("bookmarked", true));
    }

    // ---- Likes ----
    public record LikeRequest(@NotBlank String targetType, @NotNull Long targetId) {}

    @PostMapping("/likes")
    @Transactional
    public ApiResponse<Object> like(@Valid @RequestBody LikeRequest req) {
        Long uid = CurrentUser.id();
        var existing = likes.findByUserIdAndTargetTypeAndTargetId(uid, req.targetType(), req.targetId());
        boolean liked;
        if (existing.isPresent()) {
            likes.delete(existing.get());
            liked = false;
        } else {
            Like l = new Like();
            l.setUserId(uid);
            l.setTargetType(req.targetType());
            l.setTargetId(req.targetId());
            likes.save(l);
            liked = true;
        }
        return ApiResponse.ok(java.util.Map.of("liked", liked,
                "count", likes.countByTargetTypeAndTargetId(req.targetType(), req.targetId())));
    }

    // ---- Comments ----
    public record CommentRequest(@NotBlank String body, Long parentId) {}
    public record CommentView(Long id, Long userId, Long episodeId, Long parentId,
                              String body, int likeCount, Instant createdAt) {}

    @GetMapping("/episodes/{episodeId}/comments")
    public ApiResponse<List<CommentView>> listComments(@PathVariable Long episodeId) {
        List<CommentView> out = comments.findByEpisodeIdOrderByCreatedAtDesc(episodeId).stream()
                .map(c -> new CommentView(c.getId(), c.getUserId(), c.getEpisodeId(),
                        c.getParentId(), c.getBody(), c.getLikeCount(), c.getCreatedAt()))
                .toList();
        return ApiResponse.ok(out);
    }

    @PostMapping("/episodes/{episodeId}/comments")
    @Transactional
    public ApiResponse<CommentView> addComment(@PathVariable Long episodeId,
                                               @Valid @RequestBody CommentRequest req) {
        Comment c = new Comment();
        c.setUserId(CurrentUser.id());
        c.setEpisodeId(episodeId);
        c.setParentId(req.parentId());
        c.setBody(req.body());
        Comment saved = comments.save(c);
        return ApiResponse.ok(new CommentView(saved.getId(), saved.getUserId(), saved.getEpisodeId(),
                saved.getParentId(), saved.getBody(), saved.getLikeCount(), saved.getCreatedAt()));
    }
}
