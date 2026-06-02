package com.storyverse.auth.service;

import com.storyverse.auth.domain.Role;
import com.storyverse.auth.domain.User;
import com.storyverse.auth.dto.AuthDtos.*;
import com.storyverse.auth.repo.UserRepository;
import com.storyverse.common.AppExceptions.*;
import com.storyverse.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @Transactional
    public AuthResponse signup(SignupRequest req) {
        if (users.existsByEmail(req.email())) throw new ConflictException("Email already in use");
        if (users.existsByUsername(req.username())) throw new ConflictException("Username taken");

        User u = new User();
        u.setEmail(req.email());
        u.setUsername(req.username());
        u.setDisplayName(req.username());
        u.setPasswordHash(encoder.encode(req.password()));
        u.setRole(Role.READER);
        u = users.save(u);

        return buildResponse(u);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User u = users.findByEmail(req.email())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));
        if (!encoder.matches(req.password(), u.getPasswordHash()))
            throw new UnauthorizedException("Invalid credentials");
        return buildResponse(u);
    }

    public AuthResponse refresh(String refreshToken) {
        Long userId = jwt.consumeRefresh(refreshToken);
        if (userId == null) throw new UnauthorizedException("Invalid or expired refresh token");
        User u = users.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        return buildResponse(u);
    }

    public void logout(String refreshToken) {
        jwt.revokeRefresh(refreshToken);
    }

    @Transactional(readOnly = true)
    public UserView me(Long userId) {
        User u = users.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        return toView(u);
    }

    private AuthResponse buildResponse(User u) {
        var pair = jwt.issue(u.getId(), u.getRole());
        return new AuthResponse(toView(u), pair.accessToken(), pair.refreshToken(), pair.expiresIn());
    }

    private UserView toView(User u) {
        return new UserView(u.getId(), u.getEmail(), u.getUsername(), u.getDisplayName(),
                u.getAvatarUrl(), u.getRole().name(), u.getCoinBalance());
    }
}
