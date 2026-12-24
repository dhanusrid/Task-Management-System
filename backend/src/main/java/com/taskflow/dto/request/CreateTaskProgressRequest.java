package com.taskflow.dto.request;

import com.taskflow.entity.enums.WorkMood;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateTaskProgressRequest {

    @NotBlank(message = "Progress summary is required.")
    private String summary;

    @NotNull(message = "Progress percentage is required.")
    @Min(value = 0, message = "Progress percentage must be at least 0.")
    @Max(value = 100, message = "Progress percentage must be at most 100.")
    private Integer progressPct;

    private WorkMood mood = WorkMood.ON_TRACK;

    private LocalDate progressDate;
}
