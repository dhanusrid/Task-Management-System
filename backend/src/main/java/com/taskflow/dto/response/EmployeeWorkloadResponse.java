package com.taskflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeWorkloadResponse {
    private Long employeeId;
    private String userCode;
    private String name;
    private String department;
    private long activeTasks;
    private long pendingTasks;
    private long inProgressTasks;
    private long submittedForReviewTasks;
    private long highPriorityActiveTasks;
    private long openBlockers;
    private boolean overloaded;
}
