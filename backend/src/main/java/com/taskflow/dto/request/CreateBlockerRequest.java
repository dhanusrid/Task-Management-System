package com.taskflow.dto.request;

import com.taskflow.entity.enums.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateBlockerRequest {

    @NotBlank(message = "Blocker title is required.")
    @Size(max = 200, message = "Blocker title must be at most 200 characters.")
    private String title;

    @NotBlank(message = "Blocker description is required.")
    private String description;

    private TaskPriority severity = TaskPriority.MEDIUM;
}
