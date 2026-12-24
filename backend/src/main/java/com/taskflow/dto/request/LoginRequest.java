package com.taskflow.dto.request;

import com.taskflow.entity.enums.Role;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {

    @NotBlank(message = "Email or user code is required.")
    private String identifier;

    @NotBlank(message = "Password is required.")
    private String password;

    // Optional: if provided, backend verifies the account matches this role
    private Role role;
}
