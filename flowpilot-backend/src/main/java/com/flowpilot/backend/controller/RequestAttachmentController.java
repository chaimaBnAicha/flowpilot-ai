
package com.flowpilot.backend.controller;

import com.flowpilot.backend.dto.RequestAttachmentResponseDto;
import com.flowpilot.backend.service.RequestAttachmentService;

import jakarta.validation.constraints.NotBlank;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;


import java.util.List;

@RestController
@RequestMapping("/api/requests/{requestId}/attachments")
@CrossOrigin(origins = "http://localhost:5174")
public class RequestAttachmentController {

    private final RequestAttachmentService attachmentService;

    public RequestAttachmentController(
            RequestAttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<RequestAttachmentResponseDto> uploadAttachment(
            @PathVariable Long requestId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("uploadedBy") @NotBlank String uploadedBy) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(attachmentService.uploadAttachment(
                        requestId, file, uploadedBy));
    }

    @GetMapping
    public ResponseEntity<List<RequestAttachmentResponseDto>> getAttachments(
            @PathVariable Long requestId) {

        return ResponseEntity.ok(
                attachmentService.getAttachments(requestId));
    }

    @GetMapping("/{attachmentId}/download")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long requestId,
            @PathVariable Long attachmentId) {

        Resource resource = attachmentService.downloadAttachment(
                requestId, attachmentId);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getFilename() + "\""
                )
                .body(resource);
    }

}
