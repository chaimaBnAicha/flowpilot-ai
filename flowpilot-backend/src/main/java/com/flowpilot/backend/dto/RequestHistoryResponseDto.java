
package com.flowpilot.backend.dto;

import java.time.LocalDateTime;

public record RequestHistoryResponseDto(
        Long id,
        Long requestId,
        String eventType,
        String description,
        String oldValue,
        String newValue,
        String actorName,
        LocalDateTime createdAt
) {}
