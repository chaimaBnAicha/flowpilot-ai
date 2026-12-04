
package com.flowpilot.backend.dto;

public record LoginResponse(
        String token,
        Long userId,
        String firstName,
        String lastName,
        String email,
        String role
) {}
