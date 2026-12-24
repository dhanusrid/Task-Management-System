package com.taskflow.controller;

import com.taskflow.dto.request.AssignTaskRequest;
import com.taskflow.dto.request.CreateTaskRequest;
import com.taskflow.dto.request.ReviewTaskRequest;
import com.taskflow.dto.request.UpdateTaskRequest;
import com.taskflow.dto.response.ApiResponse;
import com.taskflow.dto.response.TaskResponse;
import com.taskflow.entity.enums.TaskPriority;
import com.taskflow.entity.enums.TaskStatus;
import com.taskflow.service.ManagerTaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manager/tasks")
public class ManagerTaskController {

    private final ManagerTaskService taskService;

    public ManagerTaskController(ManagerTaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TaskResponse>> createTask(@Valid @RequestBody CreateTaskRequest request) {
        TaskResponse created = taskService.createTask(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Task created successfully.", created));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getAllTasks(
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) TaskPriority priority) {
        return ResponseEntity.ok(ApiResponse.success("Tasks fetched successfully.", taskService.getAllTasks(status, priority)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskResponse>> getTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Task fetched successfully.", taskService.getTaskById(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTask(@PathVariable Long id,
                                                                @Valid @RequestBody UpdateTaskRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Task updated successfully.", taskService.updateTask(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok(ApiResponse.success("Task deleted successfully."));
    }

    @PutMapping("/{id}/assign")
    public ResponseEntity<ApiResponse<TaskResponse>> assignTask(@PathVariable Long id,
                                                                @Valid @RequestBody AssignTaskRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Task assigned successfully.", taskService.assignTask(id, request)));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<TaskResponse>> approveTask(@PathVariable Long id,
                                                                 @RequestBody(required = false) ReviewTaskRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Task approved and completed.", taskService.approveTask(id, request)));
    }

    @PostMapping("/{id}/request-changes")
    public ResponseEntity<ApiResponse<TaskResponse>> requestChanges(@PathVariable Long id,
                                                                    @RequestBody(required = false) ReviewTaskRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Changes requested successfully.", taskService.requestChanges(id, request)));
    }
}
