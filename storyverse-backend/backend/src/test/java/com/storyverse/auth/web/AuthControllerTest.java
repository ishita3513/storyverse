package com.storyverse.auth.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.storyverse.auth.dto.AuthDtos.AuthResponse;
import com.storyverse.auth.dto.AuthDtos.LoginRequest;
import com.storyverse.auth.dto.AuthDtos.RefreshRequest;
import com.storyverse.auth.dto.AuthDtos.SignupRequest;
import com.storyverse.auth.dto.AuthDtos.UserView;
import com.storyverse.auth.service.AuthService;
import com.storyverse.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        value = AuthController.class,
        excludeAutoConfiguration = {SecurityAutoConfiguration.class, UserDetailsServiceAutoConfiguration.class}
)
class AuthControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockBean AuthService authService;
    @MockBean JwtService jwtService;

    private static final UserView USER =
            new UserView(1L, "a@b.com", "alice", "Alice", null, "READER", 0);
    private static final AuthResponse AUTH =
            new AuthResponse(USER, "access-tok", "refresh-tok", 3600L);

    // ── POST /signup ──────────────────────────────────────────────────────────

    @Test
    void signup_returns200_withTokensAndUser() throws Exception {
        when(authService.signup(any())).thenReturn(AUTH);

        mvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new SignupRequest("a@b.com", "alice", "pass12345"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").value("access-tok"))
                .andExpect(jsonPath("$.data.refreshToken").value("refresh-tok"))
                .andExpect(jsonPath("$.data.user.username").value("alice"))
                .andExpect(jsonPath("$.data.user.role").value("READER"));
    }

    @Test
    void signup_returns400_whenEmailIsBlank() throws Exception {
        mvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new SignupRequest("", "alice", "pass12345"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void signup_returns400_whenEmailIsInvalid() throws Exception {
        mvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new SignupRequest("not-an-email", "alice", "pass12345"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void signup_returns400_whenPasswordTooShort() throws Exception {
        mvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new SignupRequest("a@b.com", "alice", "short"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void signup_returns400_whenUsernameTooShort() throws Exception {
        mvc.perform(post("/api/v1/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new SignupRequest("a@b.com", "ab", "pass12345"))))
                .andExpect(status().isBadRequest());
    }

    // ── POST /login ───────────────────────────────────────────────────────────

    @Test
    void login_returns200_withTokens() throws Exception {
        when(authService.login(any())).thenReturn(AUTH);

        mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(
                                new LoginRequest("a@b.com", "pass12345"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").value("access-tok"))
                .andExpect(jsonPath("$.data.expiresIn").value(3600));
    }

    @Test
    void login_returns400_whenEmailMissing() throws Exception {
        mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"pass12345\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void login_returns400_whenPasswordMissing() throws Exception {
        mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@b.com\"}"))
                .andExpect(status().isBadRequest());
    }

    // ── POST /refresh ─────────────────────────────────────────────────────────

    @Test
    void refresh_returns200_withNewTokens() throws Exception {
        when(authService.refresh("ref-tok")).thenReturn(AUTH);

        mvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(new RefreshRequest("ref-tok"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").value("access-tok"));
    }

    @Test
    void refresh_returns400_whenRefreshTokenMissing() throws Exception {
        mvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    // ── POST /logout ──────────────────────────────────────────────────────────

    @Test
    void logout_returns200_andCallsService() throws Exception {
        doNothing().when(authService).logout(anyString());

        mvc.perform(post("/api/v1/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(new RefreshRequest("ref-tok"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());

        verify(authService).logout("ref-tok");
    }
}
