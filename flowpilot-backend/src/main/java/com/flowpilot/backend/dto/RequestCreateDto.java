
package com.flowpilot.backend.dto;

import com.flowpilot.backend.entity.RequestPriority;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateDto(

        @NotBlank(message = "Title is required")
        @Size(max = 150)
        String title,

        String description,

        @NotBlank(message = "Requester name is required")
        String requesterName,

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        String requesterEmail,

        @NotNull(message = "Priority is required")
        RequestPriority priority

) {}
