package com.taskflow.util;

import com.taskflow.entity.enums.TaskStatus;
import com.taskflow.exception.InvalidTransitionException;

public final class TaskWorkflowValidator {

    private TaskWorkflowValidator() {
    }

    /**
     * Validates allowed employee task status transitions:
     * PENDING -> IN_PROGRESS
     * IN_PROGRESS -> SUBMITTED_FOR_REVIEW
     */
    public static void validateEmployeeStatusTransition(TaskStatus current, TaskStatus target) {
        if (current == target) {
            return;
        }
        boolean allowed = (current == TaskStatus.PENDING && target == TaskStatus.IN_PROGRESS)
                || (current == TaskStatus.IN_PROGRESS && target == TaskStatus.SUBMITTED_FOR_REVIEW);
        if (!allowed) {
            throw new InvalidTransitionException(
                    String.format("Invalid employee status transition from %s to %s.", current, target)
            );
        }
    }

    /**
     * Validates manager status transitions (including request changes and approval):
     * PENDING -> IN_PROGRESS
     * IN_PROGRESS -> SUBMITTED_FOR_REVIEW
     * SUBMITTED_FOR_REVIEW -> COMPLETED
     * SUBMITTED_FOR_REVIEW -> IN_PROGRESS (request changes)
     */
    public static void validateManagerStatusTransition(TaskStatus current, TaskStatus target) {
        if (current == target) {
            return;
        }
        boolean allowed = (current == TaskStatus.PENDING && target == TaskStatus.IN_PROGRESS)
                || (current == TaskStatus.IN_PROGRESS && target == TaskStatus.SUBMITTED_FOR_REVIEW)
                || (current == TaskStatus.SUBMITTED_FOR_REVIEW && target == TaskStatus.COMPLETED)
                || (current == TaskStatus.SUBMITTED_FOR_REVIEW && target == TaskStatus.IN_PROGRESS);
        if (!allowed) {
            throw new InvalidTransitionException(
                    String.format("Invalid status transition from %s to %s.", current, target)
            );
        }
    }

    public static void validateCanSubmitForReview(TaskStatus current) {
        if (current != TaskStatus.IN_PROGRESS) {
            throw new InvalidTransitionException(
                    String.format("Only IN_PROGRESS tasks can be submitted for review. Current status: %s.", current)
            );
        }
    }

    public static void validateCanReview(TaskStatus current) {
        if (current != TaskStatus.SUBMITTED_FOR_REVIEW) {
            throw new InvalidTransitionException(
                    String.format("Only SUBMITTED_FOR_REVIEW tasks can be reviewed. Current status: %s.", current)
            );
        }
    }
}
