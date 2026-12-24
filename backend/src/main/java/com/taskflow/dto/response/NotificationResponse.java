package com.taskflow.dto.response;

import com.taskflow.entity.enums.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {
    private Long id;
    private Long recipientId;
    private String title;
    private String message;
    private NotificationType type;
    private Long relatedTaskId;
    private String relatedTaskCode;
    private Boolean isRead;
    private LocalDateTime readAt;
    private LocalDateTime createdAt;
}
