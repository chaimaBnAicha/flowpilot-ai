
package com.flowpilot.backend.service;

import com.flowpilot.backend.dto.RequestAttachmentResponseDto;
import com.flowpilot.backend.entity.RequestAttachment;
import com.flowpilot.backend.repository.RequestAttachmentRepository;
import com.flowpilot.backend.repository.RequestRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import java.net.MalformedURLException;
@Service
public class RequestAttachmentService {

    private final RequestAttachmentRepository attachmentRepository;
    private final RequestRepository requestRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    public RequestAttachmentService(
            RequestAttachmentRepository attachmentRepository,
            RequestRepository requestRepository) {
        this.attachmentRepository = attachmentRepository;
        this.requestRepository = requestRepository;
    }

    public RequestAttachmentResponseDto uploadAttachment(
            Long requestId,
            MultipartFile file,
            String uploadedBy) {

        if (!requestRepository.existsById(requestId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Request not found");
        }

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "File is empty");
        }

        if (uploadedBy == null || uploadedBy.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Uploader name is required");
        }

        try {
            Path directory = Path.of(uploadDir)
                    .toAbsolutePath()
                    .normalize();

            Files.createDirectories(directory);

            String originalFileName = Path.of(
                    file.getOriginalFilename() == null
                            ? "file"
                            : file.getOriginalFilename()
            ).getFileName().toString();

            String extension = "";

            int dotIndex = originalFileName.lastIndexOf('.');
            if (dotIndex >= 0) {
                String candidate = originalFileName.substring(dotIndex);
                if (candidate.matches("\\.[a-zA-Z0-9]{1,10}")) {
                    extension = candidate;
                }
            }

            String storedFileName = UUID.randomUUID() + extension;

            Path targetPath = directory.resolve(storedFileName)
                    .normalize();

            if (!targetPath.startsWith(directory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid file name");
            }

            Files.copy(file.getInputStream(), targetPath);

            RequestAttachment attachment = new RequestAttachment();
            attachment.setRequestId(requestId);
            attachment.setOriginalFileName(originalFileName);
            attachment.setStoredFileName(storedFileName);
            attachment.setFilePath(targetPath.toString());
            attachment.setContentType(
                    file.getContentType() == null
                            ? "application/octet-stream"
                            : file.getContentType()
            );
            attachment.setFileSize(file.getSize());
            attachment.setUploadedBy(uploadedBy);

            return toDto(attachmentRepository.save(attachment));

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to store attachment");
        }
    }

    public List<RequestAttachmentResponseDto> getAttachments(Long requestId) {

        if (!requestRepository.existsById(requestId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Request not found");
        }

        return attachmentRepository
                .findByRequestIdOrderByUploadedAtDesc(requestId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private RequestAttachmentResponseDto toDto(
            RequestAttachment attachment) {

        return new RequestAttachmentResponseDto(
                attachment.getId(),
                attachment.getRequestId(),
                attachment.getOriginalFileName(),
                attachment.getContentType(),
                attachment.getFileSize(),
                attachment.getUploadedBy(),
                attachment.getUploadedAt()
        );
    }

    public Resource downloadAttachment(Long requestId, Long attachmentId) {

        RequestAttachment attachment = attachmentRepository
                .findByIdAndRequestId(attachmentId, requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Attachment not found"));

        try {
            Path filePath = Path.of(attachment.getFilePath())
                    .toAbsolutePath()
                    .normalize();

            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "File not found");
            }

            return resource;

        } catch (MalformedURLException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read attachment");
        }
    }

}
