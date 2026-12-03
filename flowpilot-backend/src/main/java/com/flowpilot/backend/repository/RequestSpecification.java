
package com.flowpilot.backend.repository;

import com.flowpilot.backend.entity.Request;
import com.flowpilot.backend.entity.RequestPriority;
import com.flowpilot.backend.entity.RequestStatus;
import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;

import java.util.ArrayList;
import java.util.List;

public class RequestSpecification {

    public static Specification<Request> filterRequests(
            String keyword,
            RequestStatus status,
            RequestPriority priority) {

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

            return criteriaBuilder.and(
                    predicates.toArray(new Predicate[0])
            );
        };
    }
}
