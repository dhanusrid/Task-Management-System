package com.taskflow.controller;

import com.taskflow.dto.response.*;
import com.taskflow.service.ManagerDashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/manager")
public class ManagerDashboardController {

    private final ManagerDashboardService dashboardService;

    public ManagerDashboardController(ManagerDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<ManagerDashboardStatsResponse>> getStats() {
        return ResponseEntity.ok(ApiResponse.success("Dashboard stats fetched successfully.", dashboardService.getStats()));
    }

    @GetMapping("/dashboard/performance")
    public ResponseEntity<ApiResponse<List<EmployeePerformanceResponse>>> getPerformance() {
        return ResponseEntity.ok(ApiResponse.success("Employee performance fetched successfully.", dashboardService.getPerformance()));
    }

    @GetMapping("/dashboard/workload")
    public ResponseEntity<ApiResponse<List<EmployeeWorkloadResponse>>> getWorkload() {
        return ResponseEntity.ok(ApiResponse.success("Employee workload fetched successfully.", dashboardService.getWorkload()));
    }

    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<List<TaskReviewResponse>>> getReviews() {
        return ResponseEntity.ok(ApiResponse.success("Task reviews fetched successfully.", dashboardService.getReviews()));
    }
}
