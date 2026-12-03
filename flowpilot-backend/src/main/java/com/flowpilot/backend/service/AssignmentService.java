
package com.flowpilot.backend.service;

import com.flowpilot.backend.dto.AssignmentCreateDto;
import com.flowpilot.backend.dto.AssignmentResponseDto;
import com.flowpilot.backend.entity.Assignment;
import com.flowpilot.backend.entity.Request;
import com.flowpilot.backend.entity.User;
import com.flowpilot.backend.repository.AssignmentRepository;
import com.flowpilot.backend.repository.RequestRepository;
import com.flowpilot.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.flowpilot.backend.entity.NotificationType;
import java.util.List;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final RequestRepository requestRepository;
    private final UserRepository userRepository;
    private final RequestHistoryService historyService;
    private final NotificationService notificationService;
    public AssignmentService(
            AssignmentRepository assignmentRepository,
            RequestRepository requestRepository,
            UserRepository userRepository,
            RequestHistoryService historyService,
            NotificationService notificationService
    ) {

        this.assignmentRepository = assignmentRepository;
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.historyService = historyService;
        this.notificationService = notificationService;
    }

    // Assign or reassign a request
    @Transactional
    public AssignmentResponseDto assignRequest(
            Long requestId,
            AssignmentCreateDto dto) {

        // Check request
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Request not found"
                ));

        // Check user
        User newUser = userRepository.findById(dto.userId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        if (!newUser.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot assign a request to an inactive user"
            );
        }

        // Find current assignment
        Assignment oldAssignment = assignmentRepository
                .findByRequestIdAndActiveTrue(requestId)
                .orElse(null);

        String oldUserName = null;

        // Deactivate previous assignment
        if (oldAssignment != null) {

            User oldUser = userRepository.findById(
                    oldAssignment.getUserId()
            ).orElse(null);

            if (oldUser != null) {
                oldUserName = oldUser.getFirstName()
                        + " " + oldUser.getLastName();
            }

            oldAssignment.setActive(false);
            assignmentRepository.save(oldAssignment);
        }

        // Create new assignment
        Assignment assignment = new Assignment();

        assignment.setRequestId(requestId);
        assignment.setUserId(newUser.getId());
        assignment.setAssignedBy(dto.assignedBy());
        assignment.setActive(true);

        Assignment savedAssignment =
                assignmentRepository.save(assignment);
        notificationService.createNotification(
                newUser.getId(),
                requestId,
                "Nouvelle demande affectée",
                "Une nouvelle demande vous a été affectée.",
                oldAssignment != null
                        ? NotificationType.REQUEST_REASSIGNED
                        : NotificationType.REQUEST_ASSIGNED
        );
        String newUserName = newUser.getFirstName()
                + " " + newUser.getLastName();

        // Record event in request history
        String eventType = oldAssignment == null
                ? "REQUEST_ASSIGNED"
                : "REQUEST_REASSIGNED";

        String description = oldAssignment == null
                ? "Request assigned to " + newUserName
                : "Request reassigned from "
                + oldUserName + " to " + newUserName;

        historyService.recordEvent(
                requestId,
                eventType,
                description,
                oldUserName,
                newUserName,
                dto.assignedBy()
        );

        return toDto(savedAssignment, newUser);
    }

    // Get all assignments of a request
    @Transactional(readOnly = true)
    public List<AssignmentResponseDto> getAssignmentsByRequest(
            Long requestId) {

        return assignmentRepository
                .findByRequestIdOrderByAssignedAtDesc(requestId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Get active assignments of a user
    @Transactional(readOnly = true)
    public List<AssignmentResponseDto> getAssignmentsByUser(
            Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User not found"
            );
        }

        return assignmentRepository
                .findByUserIdAndActiveTrue(userId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Convert entity to DTO
    private AssignmentResponseDto toDto(
            Assignment assignment) {

        User user = userRepository.findById(
                assignment.getUserId()
        ).orElse(null);

        return toDto(assignment, user);
    }

    private AssignmentResponseDto toDto(
            Assignment assignment,
            User user) {

        String userName = user == null
                ? "Unknown user"
                : user.getFirstName() + " " + user.getLastName();

        return new AssignmentResponseDto(
                assignment.getId(),
                assignment.getRequestId(),
                assignment.getUserId(),
                userName,
                assignment.getAssignedBy(),
                assignment.getAssignedAt(),
                assignment.isActive()
        );
    }
}
