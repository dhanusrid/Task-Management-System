package com.taskflow.repository;

import com.taskflow.entity.TaskReview;
import com.taskflow.entity.enums.ReviewDecision;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskReviewRepository extends JpaRepository<TaskReview, Long> {

    List<TaskReview> findAllByOrderByReviewedAtDesc();

    List<TaskReview> findByTaskIdOrderByReviewedAtDesc(Long taskId);

    List<TaskReview> findByDecisionOrderByReviewedAtDesc(ReviewDecision decision);

    long countByDecision(ReviewDecision decision);
}
