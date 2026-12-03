
package com.flowpilot.backend.dto;

import com.flowpilot.backend.entity.RequestPriority;
import com.flowpilot.backend.entity.RequestStatus;
import java.time.LocalDateTime;

public record RequestResponseDto(
        Long id,
        String title,
        String description,
        String requesterName,
        String requesterEmail,
        RequestStatus status,
        RequestPriority priority,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
