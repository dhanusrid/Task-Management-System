package com.taskflow.dto.response;

import com.taskflow.entity.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String userCode;
    private String name;
    private String email;
    private Role role;
    private String title;
    private String department;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
