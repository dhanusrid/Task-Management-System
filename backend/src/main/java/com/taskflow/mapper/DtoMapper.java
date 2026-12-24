package com.taskflow.mapper;

import com.taskflow.dto.response.*;
import com.taskflow.entity.*;
import org.springframework.stereotype.Component;

@Component
public class DtoMapper {

    public UserResponse toUserResponse(User user) {
        if (user == null) {
            return null;
        }
        return UserResponse.builder()
                .id(user.getId())
                .userCode(user.getUserCode())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .title(user.getTitle())
                .department(user.getDepartment())
                .active(user.getActive())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    public TaskResponse toTaskResponse(Task task) {
        if (task == null) {
            return null;
        }
        User assigned = task.getAssignedTo();
        User creator = task.getCreatedBy();
        User reviewer = task.getReviewedBy();
        return TaskResponse.builder()
                .id(task.getId())
                .taskCode(task.getTaskCode())
                .title(task.getTitle())
                .description(task.getDescription())
                .priority(task.getPriority())
                .status(task.getStatus())
                .dueDate(task.getDueDate())
                .assignedToId(assigned != null ? assigned.getId() : null)
                .assignedToCode(assigned != null ? assigned.getUserCode() : null)
                .assignedToName(assigned != null ? assigned.getName() : null)
                .createdById(creator != null ? creator.getId() : null)
                .createdByName(creator != null ? creator.getName() : null)
                .submissionNote(task.getSubmissionNote())
                .submittedAt(task.getSubmittedAt())
                .reviewFeedback(task.getReviewFeedback())
                .reviewedAt(task.getReviewedAt())
                .reviewedById(reviewer != null ? reviewer.getId() : null)
                .reviewedByName(reviewer != null ? reviewer.getName() : null)
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }

    public TaskProgressResponse toTaskProgressResponse(TaskProgress progress) {
        if (progress == null) {
            return null;
        }
        return TaskProgressResponse.builder()
                .id(progress.getId())
                .taskId(progress.getTask().getId())
                .taskCode(progress.getTask().getTaskCode())
                .taskTitle(progress.getTask().getTitle())
                .employeeId(progress.getEmployee().getId())
                .employeeName(progress.getEmployee().getName())
                .summary(progress.getSummary())
                .progressPct(progress.getProgressPct())
                .mood(progress.getMood())
                .progressDate(progress.getProgressDate())
                .createdAt(progress.getCreatedAt())
                .build();
    }

    public TaskReviewResponse toTaskReviewResponse(TaskReview review) {
        if (review == null) {
            return null;
        }
        return TaskReviewResponse.builder()
                .id(review.getId())
                .taskId(review.getTask().getId())
                .taskCode(review.getTask().getTaskCode())
                .taskTitle(review.getTask().getTitle())
                .reviewerId(review.getReviewer().getId())
                .reviewerName(review.getReviewer().getName())
                .decision(review.getDecision())
                .feedback(review.getFeedback())
                .reviewedAt(review.getReviewedAt())
                .build();
    }

    public WorkBlockerResponse toWorkBlockerResponse(WorkBlocker blocker) {
        if (blocker == null) {
            return null;
        }
        User resolvedBy = blocker.getResolvedBy();
        return WorkBlockerResponse.builder()
                .id(blocker.getId())
                .taskId(blocker.getTask().getId())
                .taskCode(blocker.getTask().getTaskCode())
                .taskTitle(blocker.getTask().getTitle())
                .employeeId(blocker.getEmployee().getId())
                .employeeName(blocker.getEmployee().getName())
                .title(blocker.getTitle())
                .description(blocker.getDescription())
                .severity(blocker.getSeverity())
                .status(blocker.getStatus())
                .resolutionNote(blocker.getResolutionNote())
                .resolvedById(resolvedBy != null ? resolvedBy.getId() : null)
                .resolvedByName(resolvedBy != null ? resolvedBy.getName() : null)
                .resolvedAt(blocker.getResolvedAt())
                .createdAt(blocker.getCreatedAt())
                .updatedAt(blocker.getUpdatedAt())
                .build();
    }

    public NotificationResponse toNotificationResponse(Notification notification) {
        if (notification == null) {
            return null;
        }
        Task task = notification.getRelatedTask();
        return NotificationResponse.builder()
                .id(notification.getId())
                .recipientId(notification.getRecipient().getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .relatedTaskId(task != null ? task.getId() : null)
                .relatedTaskCode(task != null ? task.getTaskCode() : null)
                .isRead(notification.getIsRead())
                .readAt(notification.getReadAt())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
