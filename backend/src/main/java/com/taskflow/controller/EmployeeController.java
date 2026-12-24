package com.taskflow.controller;

import com.taskflow.dto.request.CreateBlockerRequest;
import com.taskflow.dto.request.CreateTaskProgressRequest;
import com.taskflow.dto.request.SubmitTaskRequest;
import com.taskflow.dto.request.UpdateTaskStatusRequest;
import com.taskflow.dto.response.*;
import com.taskflow.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<EmployeeDashboardResponse>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success("Employee dashboard fetched successfully.", employeeService.getDashboard()));
    }

    @GetMapping("/tasks")
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getMyTasks() {
        return ResponseEntity.ok(ApiResponse.success("Tasks fetched successfully.", employeeService.getMyTasks()));
    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<ApiResponse<TaskResponse>> getMyTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Task fetched successfully.", employeeService.getMyTaskById(id)));
    }

    @PutMapping("/tasks/{id}/status")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTaskStatus(@PathVariable Long id,
                                                                      @Valid @RequestBody UpdateTaskStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Task status updated successfully.", employeeService.updateMyTaskStatus(id, request)));
    }

    @PostMapping("/tasks/{id}/submit")
    public ResponseEntity<ApiResponse<TaskResponse>> submitTask(@PathVariable Long id,
                                                                @RequestBody(required = false) SubmitTaskRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Task submitted for review successfully.", employeeService.submitTaskForReview(id, request)));
    }

    @GetMapping("/completed-tasks")
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getCompletedTasks() {
        return ResponseEntity.ok(ApiResponse.success("Completed tasks fetched successfully.", employeeService.getCompletedTasks()));
    }

    @PostMapping("/tasks/{id}/progress")
    public ResponseEntity<ApiResponse<TaskProgressResponse>> addProgress(@PathVariable Long id,
                                                                         @Valid @RequestBody CreateTaskProgressRequest request) {
        TaskProgressResponse progress = employeeService.addTaskProgress(id, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Task progress recorded successfully.", progress));
    }

    @GetMapping("/tasks/{id}/progress")
    public ResponseEntity<ApiResponse<List<TaskProgressResponse>>> getProgress(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Task progress fetched successfully.", employeeService.getTaskProgress(id)));
    }

    @PostMapping("/tasks/{id}/blockers")
    public ResponseEntity<ApiResponse<WorkBlockerResponse>> reportBlocker(@PathVariable Long id,
                                                                          @Valid @RequestBody CreateBlockerRequest request) {
        WorkBlockerResponse blocker = employeeService.reportBlocker(id, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Blocker reported successfully.", blocker));
    }

    @GetMapping("/blockers")
    public ResponseEntity<ApiResponse<List<WorkBlockerResponse>>> getMyBlockers() {
        return ResponseEntity.ok(ApiResponse.success("Blockers fetched successfully.", employeeService.getMyBlockers()));
    }
}
