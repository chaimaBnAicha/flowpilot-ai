
package com.flowpilot.backend.repository;

import com.flowpilot.backend.entity.Request;
import com.flowpilot.backend.entity.RequestPriority;
import com.flowpilot.backend.entity.RequestStatus;
import com.flowpilot.backend.entity.Assignment;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Subquery;

import java.util.ArrayList;
import java.util.List;

public class RequestSpecification {

    public static Specification<Request> filterRequests(
            String keyword,
            RequestStatus status,
            RequestPriority priority,
            Long assignedUserId) {

        return (root, query, criteriaBuilder) -> {

            List<Predicate> predicates = new ArrayList<>();

            // Keyword search
            if (keyword != null && !keyword.isBlank()) {

                String search = "%" + keyword.trim().toLowerCase() + "%";

                Predicate titlePredicate =
                        criteriaBuilder.like(
                                criteriaBuilder.lower(root.get("title")),
                                search
                        );

                Predicate descriptionPredicate =
                        criteriaBuilder.like(
                                criteriaBuilder.lower(root.get("description")),
                                search
                        );

                Predicate namePredicate =
                        criteriaBuilder.like(
                                criteriaBuilder.lower(root.get("requesterName")),
                                search
                        );

                Predicate emailPredicate =
                        criteriaBuilder.like(
                                criteriaBuilder.lower(root.get("requesterEmail")),
                                search
                        );

                predicates.add(
                        criteriaBuilder.or(
                                titlePredicate,
                                descriptionPredicate,
                                namePredicate,
                                emailPredicate
                        )
                );
            }

            // Status filter
            if (status != null) {
                predicates.add(
                        criteriaBuilder.equal(root.get("status"), status)
                );
            }

            // Priority filter
            if (priority != null) {
                predicates.add(
                        criteriaBuilder.equal(root.get("priority"), priority)
                );
            }

            // Filter requests assigned to a specific agent
            if (assignedUserId != null) {

                Subquery<Long> assignmentSubquery =
                        query.subquery(Long.class);

                var assignment = assignmentSubquery.from(Assignment.class);

                assignmentSubquery.select(assignment.get("requestId"))
                        .where(
                                criteriaBuilder.equal(
                                        assignment.get("userId"),
                                        assignedUserId
                                ),
                                criteriaBuilder.isTrue(
                                        assignment.get("active")
                                )
                        );

                predicates.add(
                        root.get("id").in(assignmentSubquery)
                );
            }

            return criteriaBuilder.and(
                    predicates.toArray(new Predicate[0])
            );
        };
    }
}
