
package com.flowpilot.backend.dto;

import java.time.LocalDateTime;

public record AssignmentResponseDto(
        Long id,
        Long requestId,
        Long userId,
        String userName,
        String assignedBy,
        LocalDateTime assignedAt,
        boolean active
) {}
