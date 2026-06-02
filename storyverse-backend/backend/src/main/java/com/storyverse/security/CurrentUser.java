package com.storyverse.security;

import com.storyverse.common.AppExceptions;
import org.springframework.security.core.context.SecurityContextHolder;

public final class CurrentUser {
    private CurrentUser() {}

    /** Returns authenticated userId or null if anonymous. */
    public static Long idOrNull() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Long id)) return null;
        return id;
    }

    /** Returns authenticated userId or throws 401. */
    public static Long id() {
        Long id = idOrNull();
        if (id == null) throw new AppExceptions.UnauthorizedException("Authentication required");
        return id;
    }
}
