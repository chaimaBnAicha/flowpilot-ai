
package com.flowpilot.backend.service;

import com.flowpilot.backend.dto.RequestHistoryResponseDto;
import com.flowpilot.backend.entity.RequestHistory;
import com.flowpilot.backend.repository.RequestHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RequestHistoryService {

    private final RequestHistoryRepository historyRepository;

    public RequestHistoryService(
            RequestHistoryRepository historyRepository) {
        this.historyRepository = historyRepository;
    }

    // Record a history event
    @Transactional
    public void recordEvent(
            Long requestId,
            String eventType,
            String description,
            String oldValue,
            String newValue,
            String actorName) {

        RequestHistory history = new RequestHistory();

        history.setRequestId(requestId);
        history.setEventType(eventType);
        history.setDescription(description);
        history.setOldValue(oldValue);
        history.setNewValue(newValue);
        history.setActorName(
                actorName == null || actorName.isBlank()
                        ? "System"
                        : actorName
        );

        historyRepository.save(history);
    }

    // Get request history
    @Transactional(readOnly = true)
    public List<RequestHistoryResponseDto> getHistory(
            Long requestId) {

        return historyRepository
                .findByRequestIdOrderByCreatedAtDesc(requestId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    // Convert Entity to DTO
    private RequestHistoryResponseDto toDto(
            RequestHistory history) {

        return new RequestHistoryResponseDto(
                history.getId(),
                history.getRequestId(),
                history.getEventType(),
                history.getDescription(),
                history.getOldValue(),
                history.getNewValue(),
                history.getActorName(),
                history.getCreatedAt()
        );
    }
}
