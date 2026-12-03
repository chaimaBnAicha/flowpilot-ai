
package com.flowpilot.backend.service;

import com.flowpilot.backend.dto.NotificationResponseDto;
import com.flowpilot.backend.entity.Notification;
import com.flowpilot.backend.entity.NotificationType;
import com.flowpilot.backend.repository.NotificationRepository;
import com.flowpilot.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public NotificationResponseDto createNotification(
            Long userId,
            Long requestId,
            String title,
            String message,
            NotificationType type) {

        userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setRequestId(requestId);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);

        return toDto(notificationRepository.save(notification));
    }

    public List<NotificationResponseDto> getUserNotifications(Long userId) {
        checkUserExists(userId);

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    public List<NotificationResponseDto> getUnreadNotifications(Long userId) {
        checkUserExists(userId);

        return notificationRepository
                .findByUserIdAndReadFalseOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    public long countUnreadNotifications(Long userId) {
        checkUserExists(userId);

        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository
                .findById(notificationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Notification not found"));

        if (!notification.getUserId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Notification not found");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    private void checkUserExists(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }
    }

    private NotificationResponseDto toDto(Notification notification) {
        return new NotificationResponseDto(
                notification.getId(),
                notification.getUserId(),
                notification.getRequestId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getType(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}
