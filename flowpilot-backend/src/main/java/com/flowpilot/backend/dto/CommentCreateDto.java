
package com.flowpilot.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentCreateDto(

        @NotBlank(message = "Comment cannot be empty")
        @Size(max = 5000)
        String content,

        @NotBlank(message = "Author name is required")
        @Size(max = 100)
        String authorName

) {}
