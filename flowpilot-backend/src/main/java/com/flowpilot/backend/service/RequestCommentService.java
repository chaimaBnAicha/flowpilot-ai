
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

import java.util.List;

@Service
public class RequestCommentService {

    private final RequestCommentRepository commentRepository;
    private final RequestRepository requestRepository;

    public RequestCommentService(
            RequestCommentRepository commentRepository,
            RequestRepository requestRepository) {

        this.commentRepository = commentRepository;
        this.requestRepository = requestRepository;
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

        return toDto(commentRepository.save(comment));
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
