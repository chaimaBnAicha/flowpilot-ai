
package com.flowpilot.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AssignmentCreateDto(

        @NotNull
        Long userId,

        @NotBlank
        String assignedBy

) {}
