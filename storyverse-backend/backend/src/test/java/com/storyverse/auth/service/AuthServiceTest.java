package com.storyverse.auth.service;

import com.storyverse.auth.domain.Role;
import com.storyverse.auth.domain.User;
import com.storyverse.auth.dto.AuthDtos.*;
import com.storyverse.auth.repo.UserRepository;
import com.storyverse.common.AppExceptions.*;
import com.storyverse.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock UserRepository users;
    @Mock PasswordEncoder encoder;
    @Mock JwtService jwt;
    @InjectMocks AuthService service;

    private static final JwtService.TokenPair TOKEN =
            new JwtService.TokenPair("access-tok", "refresh-tok", 3600L);

    // ── signup ───────────────────────────────────────────────────────────────

    @Test
    void signup_returnsTokensAndUserView_onHappyPath() {
        when(users.existsByEmail(anyString())).thenReturn(false);
        when(users.existsByUsername(anyString())).thenReturn(false);
        when(users.save(any())).thenReturn(savedUser(1L));
        when(jwt.issue(eq(1L), eq(Role.READER))).thenReturn(TOKEN);

        AuthResponse res = service.signup(new SignupRequest("a@b.com", "alice", "pass12345"));

        assertThat(res.accessToken()).isEqualTo("access-tok");
        assertThat(res.refreshToken()).isEqualTo("refresh-tok");
        assertThat(res.user().email()).isEqualTo("a@b.com");
        assertThat(res.user().username()).isEqualTo("alice");
        assertThat(res.user().role()).isEqualTo("READER");
    }

    @Test
    void signup_throwsConflict_whenEmailAlreadyExists() {
        when(users.existsByEmail("a@b.com")).thenReturn(true);

        assertThatThrownBy(() -> service.signup(new SignupRequest("a@b.com", "alice", "pass12345")))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Email");
    }

    @Test
    void signup_throwsConflict_whenUsernameAlreadyExists() {
        when(users.existsByEmail(anyString())).thenReturn(false);
        when(users.existsByUsername("alice")).thenReturn(true);

        assertThatThrownBy(() -> service.signup(new SignupRequest("a@b.com", "alice", "pass12345")))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Username");
    }

    @Test
    void signup_encodesPassword_beforeSaving() {
        when(users.existsByEmail(anyString())).thenReturn(false);
        when(users.existsByUsername(anyString())).thenReturn(false);
        when(encoder.encode("pass12345")).thenReturn("$hashed$");
        when(users.save(any())).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(jwt.issue(any(), any())).thenReturn(TOKEN);

        service.signup(new SignupRequest("a@b.com", "alice", "pass12345"));

        verify(encoder).encode("pass12345");
    }

    // ── login ────────────────────────────────────────────────────────────────

    @Test
    void login_returnsTokens_onValidCredentials() {
        User u = savedUser(1L);
        when(users.findByEmail("a@b.com")).thenReturn(Optional.of(u));
        when(encoder.matches("correct", u.getPasswordHash())).thenReturn(true);
        when(jwt.issue(1L, Role.READER)).thenReturn(TOKEN);

        AuthResponse res = service.login(new LoginRequest("a@b.com", "correct"));

        assertThat(res.accessToken()).isEqualTo("access-tok");
    }

    @Test
    void login_throwsUnauthorized_whenUserNotFound() {
        when(users.findByEmail(anyString())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.login(new LoginRequest("x@y.com", "pass")))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void login_throwsUnauthorized_whenPasswordMismatch() {
        when(users.findByEmail("a@b.com")).thenReturn(Optional.of(savedUser(1L)));
        when(encoder.matches(anyString(), anyString())).thenReturn(false);

        assertThatThrownBy(() -> service.login(new LoginRequest("a@b.com", "wrong")))
                .isInstanceOf(UnauthorizedException.class);
    }

    // ── refresh ──────────────────────────────────────────────────────────────

    @Test
    void refresh_returnsNewTokens_onValidRefreshToken() {
        when(jwt.consumeRefresh("ref-tok")).thenReturn(1L);
        when(users.findById(1L)).thenReturn(Optional.of(savedUser(1L)));
        when(jwt.issue(1L, Role.READER)).thenReturn(TOKEN);

        AuthResponse res = service.refresh("ref-tok");

        assertThat(res.accessToken()).isEqualTo("access-tok");
    }

    @Test
    void refresh_throwsUnauthorized_whenTokenIsInvalid() {
        when(jwt.consumeRefresh("bad")).thenReturn(null);

        assertThatThrownBy(() -> service.refresh("bad"))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void refresh_throwsUnauthorized_whenUserNoLongerExists() {
        when(jwt.consumeRefresh("ref-tok")).thenReturn(99L);
        when(users.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.refresh("ref-tok"))
                .isInstanceOf(UnauthorizedException.class);
    }

    // ── logout ───────────────────────────────────────────────────────────────

    @Test
    void logout_delegatesRevocationToJwtService() {
        service.logout("ref-tok");
        verify(jwt).revokeRefresh("ref-tok");
    }

    // ── me ───────────────────────────────────────────────────────────────────

    @Test
    void me_returnsUserView_forExistingUser() {
        when(users.findById(1L)).thenReturn(Optional.of(savedUser(1L)));

        UserView view = service.me(1L);

        assertThat(view.id()).isEqualTo(1L);
        assertThat(view.username()).isEqualTo("alice");
        assertThat(view.email()).isEqualTo("a@b.com");
        assertThat(view.coinBalance()).isZero();
    }

    @Test
    void me_throwsNotFound_whenUserDoesNotExist() {
        when(users.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.me(99L))
                .isInstanceOf(NotFoundException.class);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private User savedUser(Long id) {
        User u = new User();
        u.setId(id);
        u.setEmail("a@b.com");
        u.setUsername("alice");
        u.setDisplayName("Alice");
        u.setPasswordHash("$hashed$");
        u.setRole(Role.READER);
        u.setCoinBalance(0);
        return u;
    }
}
