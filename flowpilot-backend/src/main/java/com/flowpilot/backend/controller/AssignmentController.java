
package com.flowpilot.backend.controller;

import com.flowpilot.backend.dto.AssignmentCreateDto;
import com.flowpilot.backend.dto.AssignmentResponseDto;
import com.flowpilot.backend.service.AssignmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5174")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(
            AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    // Assign or reassign a request
    @PostMapping("/requests/{requestId}/assign")
    public ResponseEntity<AssignmentResponseDto> assignRequest(
            @PathVariable Long requestId,
            @Valid @RequestBody AssignmentCreateDto dto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(assignmentService.assignRequest(
                        requestId,
                        dto
                ));
    }

    // Get all assignments of a request
    @GetMapping("/requests/{requestId}/assignments")
    public ResponseEntity<List<AssignmentResponseDto>>
    getAssignmentsByRequest(
            @PathVariable Long requestId) {

        return ResponseEntity.ok(
                assignmentService.getAssignmentsByRequest(requestId)
        );
    }

    // Get active assignments of a user
    @GetMapping("/users/{userId}/assignments")
    public ResponseEntity<List<AssignmentResponseDto>>
    getAssignmentsByUser(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                assignmentService.getAssignmentsByUser(userId)
        );
    }
}
