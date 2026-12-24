package com.taskflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeDashboardResponse {
    private long totalAssigned;
    private long pendingTasks;
    private long inProgressTasks;
    private long submittedForReviewTasks;
    private long completedTasks;
    private long openBlockers;
    private long unreadNotifications;
    private double completionRate;
    private List<TaskResponse> recentTasks;
}
