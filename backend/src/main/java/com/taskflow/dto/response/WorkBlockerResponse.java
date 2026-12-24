package com.taskflow.dto.response;

import com.taskflow.entity.enums.BlockerStatus;
import com.taskflow.entity.enums.TaskPriority;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkBlockerResponse {
    private Long id;
    private Long taskId;
    private String taskCode;
    private String taskTitle;
    private Long employeeId;
    private String employeeName;
    private String title;
    private String description;
    private TaskPriority severity;
    private BlockerStatus status;
    private String resolutionNote;
    private Long resolvedById;
    private String resolvedByName;
    private LocalDateTime resolvedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
