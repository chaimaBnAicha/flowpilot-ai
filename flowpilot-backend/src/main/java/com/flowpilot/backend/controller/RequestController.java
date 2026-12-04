
package com.flowpilot.backend.controller;

import com.flowpilot.backend.dto.*;
import com.flowpilot.backend.service.RequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.flowpilot.backend.entity.RequestStatus;
import com.flowpilot.backend.entity.RequestPriority;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = "http://localhost:5173")
public class RequestController {

    private final RequestService requestService;

    public RequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    // CREATE
    @PostMapping
    public ResponseEntity<RequestResponseDto> createRequest(
            @Valid @RequestBody RequestCreateDto dto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(requestService.createRequest(dto));
    }

    // GET ALL

    @GetMapping
    public ResponseEntity<Page<RequestResponseDto>> getAllRequests(

            @RequestParam(required = false)
            String keyword,

            @RequestParam(required = false)
            RequestStatus status,

            @RequestParam(required = false)
            RequestPriority priority,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "10")
            int size,

            @RequestParam(defaultValue = "createdAt")
            String sortBy,

            @RequestParam(defaultValue = "DESC")
            String direction

    ) {

        return ResponseEntity.ok(
                requestService.searchRequests(
                        keyword,
                        status,
                        priority,
                        page,
                        size,
                        sortBy,
                        direction
                )
        );
    }


    // GET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<RequestResponseDto> getRequestById(
            @PathVariable Long id) {

        return ResponseEntity.ok(requestService.getRequestById(id));
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<RequestResponseDto> updateRequest(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateDto dto) {

        return ResponseEntity.ok(
                requestService.updateRequest(id, dto)
        );
    }

    // DELETE
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRequest(
            @PathVariable Long id) {

        requestService.deleteRequest(id);

        return ResponseEntity.noContent().build();
    }
}
