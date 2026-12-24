package com.taskflow.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateEmployeeRequest {

    @Size(max = 100, message = "Name must be at most 100 characters.")
    private String name;

    @Email(message = "Email must be valid.")
    @Size(max = 150, message = "Email must be at most 150 characters.")
    private String email;

    @Size(min = 6, max = 100, message = "Password must be between 6 and 100 characters.")
    private String password;

    @Size(max = 100, message = "Title must be at most 100 characters.")
    private String title;

    @Size(max = 100, message = "Department must be at most 100 characters.")
    private String department;

    private Boolean active;
}
