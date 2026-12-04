
package com.flowpilot.backend.controller;

import com.flowpilot.backend.dto.CommentCreateDto;
import com.flowpilot.backend.dto.CommentResponseDto;
import com.flowpilot.backend.service.RequestCommentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests/{requestId}/comments")
@CrossOrigin(origins = "http://localhost:5173")
public class RequestCommentController {

    private final RequestCommentService commentService;

    public RequestCommentController(
            RequestCommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping
    public ResponseEntity<CommentResponseDto> addComment(
            @PathVariable Long requestId,
            @Valid @RequestBody CommentCreateDto dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(commentService.addComment(requestId, dto));
    }

    @GetMapping
    public ResponseEntity<List<CommentResponseDto>> getComments(
            @PathVariable Long requestId) {

        return ResponseEntity.ok(
                commentService.getComments(requestId)
        );
    }
}
