package com.storyverse.common;

/** Standard response envelope: { data, meta, error }. */
public record ApiResponse<T>(T data, Object meta, ApiError error) {
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(data, null, null);
    }
    public static <T> ApiResponse<T> ok(T data, Object meta) {
        return new ApiResponse<>(data, meta, null);
    }
    public static ApiResponse<Object> fail(String code, String message) {
        return new ApiResponse<>(null, null, new ApiError(code, message));
    }
    public record ApiError(String code, String message) {}
}
