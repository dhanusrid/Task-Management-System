package com.taskflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ManagerDashboardStatsResponse {
    private long totalEmployees;
    private long activeEmployees;
    private long totalTasks;
    private long pendingTasks;
    private long inProgressTasks;
    private long submittedForReviewTasks;
    private long completedTasks;
    private long highPriorityTasks;
    private long openBlockers;
    private double completionRate;
}
