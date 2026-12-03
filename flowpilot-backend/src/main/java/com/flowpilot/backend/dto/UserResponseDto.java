
package com.flowpilot.backend.dto;

import com.flowpilot.backend.entity.UserRole;
import java.time.LocalDateTime;

public record UserResponseDto(
        Long id,
        String firstName,
        String lastName,
        String email,
        UserRole role,
        boolean active,
        LocalDateTime createdAt
) {}
