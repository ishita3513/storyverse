package com.storyverse.common;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

public class AppExceptions {

    /** 404 */
    public static class NotFoundException extends RuntimeException {
        public NotFoundException(String msg) { super(msg); }
    }

    /** 400 */
    public static class BadRequestException extends RuntimeException {
        public BadRequestException(String msg) { super(msg); }
    }

    /** 409 */
    public static class ConflictException extends RuntimeException {
        public ConflictException(String msg) { super(msg); }
    }

    /** 401 */
    public static class UnauthorizedException extends RuntimeException {
        public UnauthorizedException(String msg) { super(msg); }
    }

    @RestControllerAdvice
    public static class GlobalExceptionHandler {
        @ExceptionHandler(NotFoundException.class)
        public ResponseEntity<ApiResponse<Object>> notFound(NotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.fail("NOT_FOUND", e.getMessage()));
        }
        @ExceptionHandler(BadRequestException.class)
        public ResponseEntity<ApiResponse<Object>> badRequest(BadRequestException e) {
            return ResponseEntity.badRequest().body(ApiResponse.fail("BAD_REQUEST", e.getMessage()));
        }
        @ExceptionHandler(ConflictException.class)
        public ResponseEntity<ApiResponse<Object>> conflict(ConflictException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(ApiResponse.fail("CONFLICT", e.getMessage()));
        }
        @ExceptionHandler(UnauthorizedException.class)
        public ResponseEntity<ApiResponse<Object>> unauthorized(UnauthorizedException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.fail("UNAUTHORIZED", e.getMessage()));
        }
        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<ApiResponse<Object>> validation(MethodArgumentNotValidException e) {
            String msg = e.getBindingResult().getFieldErrors().stream()
                    .findFirst().map(f -> f.getField() + " " + f.getDefaultMessage())
                    .orElse("Validation failed");
            return ResponseEntity.badRequest().body(ApiResponse.fail("VALIDATION", msg));
        }
    }
}
