package com.taskflow.dto.response;

import com.taskflow.entity.enums.WorkMood;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskProgressResponse {
    private Long id;
    private Long taskId;
    private String taskCode;
    private String taskTitle;
    private Long employeeId;
    private String employeeName;
    private String summary;
    private Integer progressPct;
    private WorkMood mood;
    private LocalDate progressDate;
    private LocalDateTime createdAt;
}
