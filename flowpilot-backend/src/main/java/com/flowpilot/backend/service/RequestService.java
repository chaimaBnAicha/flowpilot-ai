
package com.flowpilot.backend.service;

import com.flowpilot.backend.dto.*;
import com.flowpilot.backend.entity.*;
import com.flowpilot.backend.repository.RequestRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import com.flowpilot.backend.entity.RequestStatus;
import com.flowpilot.backend.entity.RequestPriority;
import com.flowpilot.backend.repository.RequestSpecification;
import java.util.List;
import org.springframework.transaction.annotation.Transactional;
import com.flowpilot.backend.repository.AssignmentRepository;
import com.flowpilot.backend.security.CustomUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
@Service
public class RequestService {

    private final RequestRepository requestRepository;
    private final RequestHistoryService historyService;
    private final AssignmentRepository assignmentRepository;
    private final NotificationService notificationService;
    public RequestService(
            RequestRepository requestRepository,
            RequestHistoryService historyService,
            AssignmentRepository assignmentRepository,
            NotificationService notificationService) {

        this.requestRepository = requestRepository;
        this.historyService = historyService;
        this.assignmentRepository = assignmentRepository;
        this.notificationService = notificationService;
    }
    // Create
    @Transactional
    public RequestResponseDto createRequest(RequestCreateDto dto) {

        Request request = new Request();

        request.setTitle(dto.title());
        request.setDescription(dto.description());
        request.setRequesterName(dto.requesterName());
        request.setRequesterEmail(dto.requesterEmail());
        request.setPriority(dto.priority());
        request.setStatus(RequestStatus.NEW);

        Request savedRequest = requestRepository.save(request);

        historyService.recordEvent(
                savedRequest.getId(),
                "REQUEST_CREATED",
                "Request created",
                null,
                savedRequest.getTitle(),
                "System"
        );

        return toResponseDto(savedRequest);
    }

    // Get all
    public List<RequestResponseDto> getAllRequests() {

        CustomUserDetails currentUser = getCurrentUser();

        if (currentUser.getUser().getRole() == UserRole.AGENT) {

            Long userId = currentUser.getUserId();

            return assignmentRepository.findByUserIdAndActiveTrue(userId)
                    .stream()
                    .map(assignment -> findRequest(assignment.getRequestId()))
                    .map(this::toResponseDto)
                    .toList();
        }

        return requestRepository.findAll()
                .stream()
                .map(this::toResponseDto)
                .toList();
    }

    // Get by ID
    public RequestResponseDto getRequestById(Long id) {

        checkAgentAccess(id);

        Request request = findRequest(id);

        return toResponseDto(request);
    }

    // Update
    @Transactional
    public RequestResponseDto updateRequest(
            Long id,
            RequestUpdateDto dto) {
        checkAgentAccess(id);

        Request request = findRequest(id);

        // Keep old values before updating
        String oldTitle = request.getTitle();
        String oldDescription = request.getDescription();
        RequestStatus oldStatus = request.getStatus();
        RequestPriority oldPriority = request.getPriority();

        // Update request
        request.setTitle(dto.title());
        request.setDescription(dto.description());
        request.setRequesterName(dto.requesterName());
        request.setRequesterEmail(dto.requesterEmail());
        request.setStatus(dto.status());
        request.setPriority(dto.priority());

        Request updatedRequest = requestRepository.save(request);

        // Record title change
        if (!java.util.Objects.equals(oldTitle, dto.title())) {
            historyService.recordEvent(
                    id,
                    "TITLE_CHANGED",
                    "Request title changed",
                    oldTitle,
                    dto.title(),
                    "System"
            );
        }

        // Record description change
        if (!java.util.Objects.equals(oldDescription, dto.description())) {
            historyService.recordEvent(
                    id,
                    "DESCRIPTION_CHANGED",
                    "Request description changed",
                    oldDescription,
                    dto.description(),
                    "System"
            );
        }

        // Record status change
        if (oldStatus != dto.status()) {
            historyService.recordEvent(
                    id,
                    "STATUS_CHANGED",
                    "Request status changed",
                    String.valueOf(oldStatus),
                    String.valueOf(dto.status()),
                    "System"
            );
        }
        // Notify the assigned user about status change
        if (oldStatus != dto.status()) {

            Assignment assignment = assignmentRepository
                    .findByRequestIdAndActiveTrue(id)
                    .orElse(null);

            if (assignment != null) {
                notificationService.createNotification(
                        assignment.getUserId(),
                        id,
                        "Statut de demande modifié",
                        "Le statut de votre demande est passé de "
                                + oldStatus + " à " + dto.status(),
                        NotificationType.STATUS_CHANGED
                );
            }
        }

        // Record priority change
        if (oldPriority != dto.priority()) {
            historyService.recordEvent(
                    id,
                    "PRIORITY_CHANGED",
                    "Request priority changed",
                    String.valueOf(oldPriority),
                    String.valueOf(dto.priority()),
                    "System"
            );
        }

        return toResponseDto(updatedRequest);
    }
    // Delete
    @Transactional
    public void deleteRequest(Long id) {

        Request request = findRequest(id);

        historyService.recordEvent(
                id,
                "REQUEST_DELETED",
                "Request deleted",
                request.getTitle(),
                null,
                "System"
        );

        requestRepository.delete(request);
    }

    // Find request or throw 404
    private Request findRequest(Long id) {

        return requestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Request not found with ID: " + id
                ));
    }

    // Entity to DTO
    private RequestResponseDto toResponseDto(Request request) {

        return new RequestResponseDto(
                request.getId(),
                request.getTitle(),
                request.getDescription(),
                request.getRequesterName(),
                request.getRequesterEmail(),
                request.getStatus(),
                request.getPriority(),
                request.getCreatedAt(),
                request.getUpdatedAt()
        );
    }


    public Page<RequestResponseDto> searchRequests(
            String keyword,
            RequestStatus status,
            RequestPriority priority,
            int page,
            int size,
            String sortBy,
            String direction) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page index cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100"
            );
        }

        List<String> allowedFields = List.of(
                "id", "title", "status",
                "priority", "createdAt", "updatedAt"
        );

        if (!allowedFields.contains(sortBy)) {
            throw new IllegalArgumentException(
                    "Invalid sort field: " + sortBy
            );
        }

        Sort.Direction sortDirection =
                Sort.Direction.fromString(direction);

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );

        CustomUserDetails currentUser = getCurrentUser();

        Long assignedUserId = null;

        if (currentUser.getUser().getRole() == UserRole.AGENT) {
            assignedUserId = currentUser.getUserId();
        }

        return requestRepository.findAll(
                RequestSpecification.filterRequests(
                        keyword,
                        status,
                        priority,
                        assignedUserId
                ),
                pageable
        ).map(this::toResponseDto);
    }

    private CustomUserDetails getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !(authentication.getPrincipal() instanceof CustomUserDetails)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not authenticated"
            );
        }

        return (CustomUserDetails) authentication.getPrincipal();
    }
    private void checkAgentAccess(Long requestId) {

        CustomUserDetails currentUser = getCurrentUser();

        if (currentUser.getUser().getRole() == UserRole.AGENT) {

            boolean isAssigned = assignmentRepository
                    .findByRequestIdAndActiveTrue(requestId)
                    .map(assignment ->
                            assignment.getUserId().equals(currentUser.getUserId()))
                    .orElse(false);

            if (!isAssigned) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You are not assigned to this request"
                );
            }
        }
    }

}
