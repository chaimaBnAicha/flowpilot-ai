
package com.flowpilot.backend.service;

import com.flowpilot.backend.dto.CommentCreateDto;
import com.flowpilot.backend.dto.CommentResponseDto;
import com.flowpilot.backend.entity.Request;
import com.flowpilot.backend.entity.RequestComment;
import com.flowpilot.backend.repository.RequestCommentRepository;
import com.flowpilot.backend.repository.RequestRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.flowpilot.backend.entity.Assignment;
import com.flowpilot.backend.entity.NotificationType;
import com.flowpilot.backend.repository.AssignmentRepository;
import java.util.Optional;

import java.util.List;

@Service
public class RequestCommentService {

    private final RequestCommentRepository commentRepository;
    private final RequestRepository requestRepository;
    private final AssignmentRepository assignmentRepository;
    private final NotificationService notificationService;
    public RequestCommentService(
            RequestCommentRepository commentRepository,
            RequestRepository requestRepository,
            AssignmentRepository assignmentRepository,
            NotificationService notificationService) {

        this.commentRepository = commentRepository;
        this.requestRepository = requestRepository;
        this.assignmentRepository = assignmentRepository;
        this.notificationService = notificationService;
    }
    @Transactional
    public CommentResponseDto addComment(
            Long requestId,
            CommentCreateDto dto) {

        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Request not found"
                ));

        RequestComment comment = new RequestComment();

        comment.setContent(dto.content());
        comment.setAuthorName(dto.authorName());
        comment.setRequest(request);

        RequestComment savedComment = commentRepository.save(comment);

        // Find the active assigned user
        Optional<Assignment> assignment =
                assignmentRepository.findByRequestIdAndActiveTrue(requestId);

        // Notify the assigned user
        assignment.ifPresent(activeAssignment ->
                notificationService.createNotification(
                        activeAssignment.getUserId(),
                        requestId,
                        "Nouveau commentaire",
                        "Un nouveau commentaire a été ajouté par "
                                + dto.authorName()
                                + " sur la demande : "
                                + request.getTitle(),
                        NotificationType.NEW_COMMENT
                )
        );

        return toDto(savedComment);
    }
    @Transactional(readOnly = true)
    public List<CommentResponseDto> getComments(Long requestId) {

        if (!requestRepository.existsById(requestId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Request not found"
            );
        }

        return commentRepository
                .findByRequestIdOrderByCreatedAtAsc(requestId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private CommentResponseDto toDto(RequestComment comment) {

        return new CommentResponseDto(
                comment.getId(),
                comment.getContent(),
                comment.getAuthorName(),
                comment.getRequest().getId(),
                comment.getCreatedAt()
        );
    }
}
