
package com.flowpilot.backend.repository;

import com.flowpilot.backend.entity.RequestAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RequestAttachmentRepository
        extends JpaRepository<RequestAttachment, Long> {

    List<RequestAttachment> findByRequestIdOrderByUploadedAtDesc(Long requestId);

    Optional<RequestAttachment> findByIdAndRequestId(Long id, Long requestId);
}
