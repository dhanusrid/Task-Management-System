package com.taskflow.dto.response;

import com.taskflow.entity.enums.ReviewDecision;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskReviewResponse {
    private Long id;
    private Long taskId;
    private String taskCode;
    private String taskTitle;
    private Long reviewerId;
    private String reviewerName;
    private ReviewDecision decision;
    private String feedback;
    private LocalDateTime reviewedAt;
}
