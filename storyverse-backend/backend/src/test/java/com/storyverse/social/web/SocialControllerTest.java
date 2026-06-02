package com.storyverse.social.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.storyverse.security.JwtService;
import com.storyverse.social.domain.SocialEntities.*;
import com.storyverse.social.repo.BookmarkRepository;
import com.storyverse.social.repo.CommentRepository;
import com.storyverse.social.repo.FollowRepository;
import com.storyverse.social.repo.LikeRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        value = SocialController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, UserDetailsServiceAutoConfiguration.class}
)
class SocialControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockBean JwtService jwtService;
    @MockBean FollowRepository follows;
    @MockBean BookmarkRepository bookmarks;
    @MockBean LikeRepository likes;
    @MockBean CommentRepository comments;

    @AfterEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    private static RequestPostProcessor authenticated() {
        return request -> {
            var ctx = SecurityContextHolder.createEmptyContext();
            ctx.setAuthentication(new UsernamePasswordAuthenticationToken(1L, null, List.of()));
            SecurityContextHolder.setContext(ctx);
            return request;
        };
    }

    // ── POST /follows/{creatorId} ─────────────────────────────────────────────

    @Test
    void follow_returns200_withFollowingTrue_whenNotAlreadyFollowing() throws Exception {
        when(follows.findByFollowerIdAndCreatorId(1L, 5L)).thenReturn(Optional.empty());
        when(follows.save(any())).thenReturn(new Follow());
        when(follows.countByCreatorId(5L)).thenReturn(101L);

        mvc.perform(post("/api/v1/follows/5").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.following").value(true))
                .andExpect(jsonPath("$.data.followerCount").value(101));
    }

    @Test
    void follow_returns200_withExistingFollowCount_whenAlreadyFollowing() throws Exception {
        Follow existing = new Follow();
        when(follows.findByFollowerIdAndCreatorId(1L, 5L)).thenReturn(Optional.of(existing));
        when(follows.countByCreatorId(5L)).thenReturn(50L);

        mvc.perform(post("/api/v1/follows/5").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.following").value(true))
                .andExpect(jsonPath("$.data.followerCount").value(50));

        verify(follows, never()).save(any());
    }

    // ── DELETE /follows/{creatorId} ───────────────────────────────────────────

    @Test
    void unfollow_returns200_withFollowingFalse() throws Exception {
        Follow existing = new Follow();
        when(follows.findByFollowerIdAndCreatorId(1L, 5L)).thenReturn(Optional.of(existing));

        mvc.perform(delete("/api/v1/follows/5").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.following").value(false));

        verify(follows).delete(existing);
    }

    @Test
    void unfollow_returns200_evenWhenNotFollowing() throws Exception {
        when(follows.findByFollowerIdAndCreatorId(1L, 5L)).thenReturn(Optional.empty());

        mvc.perform(delete("/api/v1/follows/5").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.following").value(false));
    }

    // ── POST /bookmarks/{seriesId} ────────────────────────────────────────────

    @Test
    void bookmark_returns200_withBookmarkedTrue_whenNotBookmarked() throws Exception {
        when(bookmarks.findByUserIdAndSeriesId(1L, 3L)).thenReturn(Optional.empty());
        when(bookmarks.save(any())).thenReturn(new Bookmark());

        mvc.perform(post("/api/v1/bookmarks/3").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bookmarked").value(true));
    }

    @Test
    void bookmark_returns200_withBookmarkedFalse_whenAlreadyBookmarked() throws Exception {
        Bookmark existing = new Bookmark();
        when(bookmarks.findByUserIdAndSeriesId(1L, 3L)).thenReturn(Optional.of(existing));

        mvc.perform(post("/api/v1/bookmarks/3").with(authenticated()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bookmarked").value(false));
    }

    // ── POST /likes ───────────────────────────────────────────────────────────

    @Test
    void like_returns200_withLikedTrue_whenNotYetLiked() throws Exception {
        when(likes.findByUserIdAndTargetTypeAndTargetId(1L, "EPISODE", 7L))
                .thenReturn(Optional.empty());
        when(likes.save(any())).thenReturn(new Like());
        when(likes.countByTargetTypeAndTargetId("EPISODE", 7L)).thenReturn(42L);

        mvc.perform(post("/api/v1/likes")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("targetType", "EPISODE", "targetId", 7))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.liked").value(true))
                .andExpect(jsonPath("$.data.count").value(42));
    }

    @Test
    void like_returns200_withLikedFalse_whenAlreadyLiked() throws Exception {
        Like existing = new Like();
        when(likes.findByUserIdAndTargetTypeAndTargetId(1L, "EPISODE", 7L))
                .thenReturn(Optional.of(existing));
        when(likes.countByTargetTypeAndTargetId("EPISODE", 7L)).thenReturn(41L);

        mvc.perform(post("/api/v1/likes")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("targetType", "EPISODE", "targetId", 7))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.liked").value(false));
    }

    @Test
    void like_returns400_whenTargetTypeIsMissing() throws Exception {
        mvc.perform(post("/api/v1/likes")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"targetId\":7}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void like_returns400_whenTargetIdIsMissing() throws Exception {
        mvc.perform(post("/api/v1/likes")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"targetType\":\"EPISODE\"}"))
                .andExpect(status().isBadRequest());
    }

    // ── GET /episodes/{episodeId}/comments ────────────────────────────────────

    @Test
    void listComments_returns200_withCommentList() throws Exception {
        Comment c1 = comment(1L, 1L, 10L, "Great chapter!");
        Comment c2 = comment(2L, 2L, 10L, "Amazing writing.");
        when(comments.findByEpisodeIdOrderByCreatedAtDesc(10L)).thenReturn(List.of(c1, c2));

        mvc.perform(get("/api/v1/episodes/10/comments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andExpect(jsonPath("$.data[0].body").value("Great chapter!"))
                .andExpect(jsonPath("$.data[1].body").value("Amazing writing."));
    }

    @Test
    void listComments_returns200_withEmptyList() throws Exception {
        when(comments.findByEpisodeIdOrderByCreatedAtDesc(10L)).thenReturn(List.of());

        mvc.perform(get("/api/v1/episodes/10/comments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());
    }

    // ── POST /episodes/{episodeId}/comments ───────────────────────────────────

    @Test
    void addComment_returns200_withSavedComment() throws Exception {
        when(comments.save(any())).thenAnswer(inv -> {
            Comment c = inv.getArgument(0);
            c.setId(99L);
            return c;
        });

        mvc.perform(post("/api/v1/episodes/10/comments")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                Map.of("body", "Loved this episode!", "parentId", ""))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.body").value("Loved this episode!"))
                .andExpect(jsonPath("$.data.id").value(99));
    }

    @Test
    void addComment_returns400_whenBodyIsBlank() throws Exception {
        mvc.perform(post("/api/v1/episodes/10/comments")
                        .with(authenticated())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"body\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    // ── helpers ───────────────────────────────────────────────────────────────

    private Comment comment(Long id, Long userId, Long episodeId, String body) {
        Comment c = new Comment();
        c.setId(id);
        c.setUserId(userId);
        c.setEpisodeId(episodeId);
        c.setBody(body);
        c.setLikeCount(0);
        c.setCreatedAt(Instant.now());
        return c;
    }
}
