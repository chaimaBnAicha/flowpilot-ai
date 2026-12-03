
package com.flowpilot.backend.controller;

import com.flowpilot.backend.dto.RequestHistoryResponseDto;
import com.flowpilot.backend.service.RequestHistoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests/{requestId}/history")
@CrossOrigin(origins = "http://localhost:5174")
public class RequestHistoryController {

    private final RequestHistoryService historyService;

    public RequestHistoryController(
            RequestHistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping
    public ResponseEntity<List<RequestHistoryResponseDto>> getHistory(
            @PathVariable Long requestId) {

        return ResponseEntity.ok(
                historyService.getHistory(requestId)
        );
    }
}
