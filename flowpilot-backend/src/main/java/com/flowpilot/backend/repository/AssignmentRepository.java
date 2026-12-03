
package com.flowpilot.backend.repository;

import com.flowpilot.backend.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssignmentRepository
        extends JpaRepository<Assignment, Long> {

    List<Assignment> findByRequestIdOrderByAssignedAtDesc(
            Long requestId
    );

    List<Assignment> findByUserIdAndActiveTrue(
            Long userId
    );

    Optional<Assignment> findByRequestIdAndActiveTrue(
            Long requestId
    );
}
