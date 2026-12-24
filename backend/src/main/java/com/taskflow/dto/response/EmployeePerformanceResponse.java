package com.taskflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeePerformanceResponse {
    private Long employeeId;
    private String userCode;
    private String name;
    private String department;
    private long totalAssigned;
    private long completedTasks;
    private long inReviewTasks;
    private long inProgressTasks;
    private long pendingTasks;
    private double completionRate;
}
