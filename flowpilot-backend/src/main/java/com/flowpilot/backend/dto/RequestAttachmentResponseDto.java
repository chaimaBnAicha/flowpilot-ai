
package com.flowpilot.backend.dto;

import java.time.LocalDateTime;

public record RequestAttachmentResponseDto(
        Long id,
        Long requestId,
        String originalFileName,
        String contentType,
        Long fileSize,
        String uploadedBy,
        LocalDateTime uploadedAt
) {}
