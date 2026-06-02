package com.storyverse.security;

import com.storyverse.auth.domain.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {

    private final JwtProperties props;
    private final StringRedisTemplate redis;
    private final SecretKey key;

    public JwtService(JwtProperties props, StringRedisTemplate redis) {
        this.props = props;
        this.redis = redis;
        this.key = Keys.hmacShaKeyFor(props.getSecret().getBytes(StandardCharsets.UTF_8));
    }

    public record TokenPair(String accessToken, String refreshToken, long expiresIn) {}

    public TokenPair issue(Long userId, Role role) {
        Instant now = Instant.now();
        String access = Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("role", role.name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(props.getAccessTtlSeconds())))
                .signWith(key)
                .compact();

        String refresh = UUID.randomUUID().toString();
        // Store refresh -> userId in Redis with TTL; rotation invalidates old token.
        redis.opsForValue().set(refreshKey(refresh), String.valueOf(userId),
                Duration.ofSeconds(props.getRefreshTtlSeconds()));

        return new TokenPair(access, refresh, props.getAccessTtlSeconds());
    }

    /** Parses & validates an access token, returning the userId, or null if invalid. */
    public Long parseUserId(String accessToken) {
        try {
            Claims c = Jwts.parser().verifyWith(key).build()
                    .parseSignedClaims(accessToken).getPayload();
            return Long.valueOf(c.getSubject());
        } catch (Exception e) {
            return null;
        }
    }

    public Role parseRole(String accessToken) {
        try {
            Claims c = Jwts.parser().verifyWith(key).build()
                    .parseSignedClaims(accessToken).getPayload();
            return Role.valueOf(c.get("role", String.class));
        } catch (Exception e) {
            return null;
        }
    }

    /** Consumes a refresh token (single-use rotation). Returns userId or null. */
    public Long consumeRefresh(String refreshToken) {
        String k = refreshKey(refreshToken);
        String userId = redis.opsForValue().get(k);
        if (userId == null) return null;
        redis.delete(k);
        return Long.valueOf(userId);
    }

    public void revokeRefresh(String refreshToken) {
        redis.delete(refreshKey(refreshToken));
    }

    private String refreshKey(String token) {
        return "refresh:" + token;
    }
}
