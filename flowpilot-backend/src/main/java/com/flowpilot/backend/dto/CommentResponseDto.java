
package com.flowpilot.backend.dto;

import java.time.LocalDateTime;

public record CommentResponseDto(
        Long id,
        String content,
        String authorName,
        Long requestId,
        LocalDateTime createdAt
) {}
