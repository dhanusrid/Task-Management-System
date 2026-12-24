package com.taskflow.service;

import com.taskflow.dto.response.*;
import com.taskflow.entity.Task;
import com.taskflow.entity.User;
import com.taskflow.entity.enums.BlockerStatus;
import com.taskflow.entity.enums.Role;
import com.taskflow.entity.enums.TaskPriority;
import com.taskflow.entity.enums.TaskStatus;
import com.taskflow.mapper.DtoMapper;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.TaskReviewRepository;
import com.taskflow.repository.UserRepository;
import com.taskflow.repository.WorkBlockerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ManagerDashboardService {

    private static final long HIGH_WORKLOAD_THRESHOLD = 3L;

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final TaskReviewRepository taskReviewRepository;
    private final WorkBlockerRepository workBlockerRepository;
    private final DtoMapper dtoMapper;

    public ManagerDashboardService(UserRepository userRepository,
                                   TaskRepository taskRepository,
                                   TaskReviewRepository taskReviewRepository,
                                   WorkBlockerRepository workBlockerRepository,
                                   DtoMapper dtoMapper) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.taskReviewRepository = taskReviewRepository;
        this.workBlockerRepository = workBlockerRepository;
        this.dtoMapper = dtoMapper;
    }

    @Transactional(readOnly = true)
    public ManagerDashboardStatsResponse getStats() {
        long totalEmployees = userRepository.countByRole(Role.EMPLOYEE);
        long activeEmployees = userRepository.countByRoleAndActiveTrue(Role.EMPLOYEE);
        long totalTasks = taskRepository.count();
        long pendingTasks = taskRepository.countByStatus(TaskStatus.PENDING);
        long inProgressTasks = taskRepository.countByStatus(TaskStatus.IN_PROGRESS);
        long submittedTasks = taskRepository.countByStatus(TaskStatus.SUBMITTED_FOR_REVIEW);
        long completedTasks = taskRepository.countByStatus(TaskStatus.COMPLETED);
        long highPriorityTasks = taskRepository.countByPriority(TaskPriority.HIGH);
        long openBlockers = workBlockerRepository.countByStatus(BlockerStatus.OPEN);

        double completionRate = totalTasks == 0 ? 0.0 : round2((completedTasks * 100.0) / totalTasks);

        return ManagerDashboardStatsResponse.builder()
                .totalEmployees(totalEmployees)
                .activeEmployees(activeEmployees)
                .totalTasks(totalTasks)
                .pendingTasks(pendingTasks)
                .inProgressTasks(inProgressTasks)
                .submittedForReviewTasks(submittedTasks)
                .completedTasks(completedTasks)
                .highPriorityTasks(highPriorityTasks)
                .openBlockers(openBlockers)
                .completionRate(completionRate)
                .build();
    }

    @Transactional(readOnly = true)
    public List<EmployeePerformanceResponse> getPerformance() {
        List<User> employees = userRepository.findByRoleAndActiveTrueOrderByNameAsc(Role.EMPLOYEE);
        return employees.stream().map(emp -> {
            long total = taskRepository.countByAssignedToId(emp.getId());
            long completed = taskRepository.countByAssignedToIdAndStatus(emp.getId(), TaskStatus.COMPLETED);
            long inReview = taskRepository.countByAssignedToIdAndStatus(emp.getId(), TaskStatus.SUBMITTED_FOR_REVIEW);
            long inProgress = taskRepository.countByAssignedToIdAndStatus(emp.getId(), TaskStatus.IN_PROGRESS);
            long pending = taskRepository.countByAssignedToIdAndStatus(emp.getId(), TaskStatus.PENDING);
            double rate = total == 0 ? 0.0 : round2((completed * 100.0) / total);

            return EmployeePerformanceResponse.builder()
                    .employeeId(emp.getId())
                    .userCode(emp.getUserCode())
                    .name(emp.getName())
                    .department(emp.getDepartment())
                    .totalAssigned(total)
                    .completedTasks(completed)
                    .inReviewTasks(inReview)
                    .inProgressTasks(inProgress)
                    .pendingTasks(pending)
                    .completionRate(rate)
                    .build();
        }).toList();
    }

    @Transactional(readOnly = true)
    public List<EmployeeWorkloadResponse> getWorkload() {
        List<User> employees = userRepository.findByRoleAndActiveTrueOrderByNameAsc(Role.EMPLOYEE);
        List<TaskStatus> activeStatuses = List.of(
                TaskStatus.PENDING,
                TaskStatus.IN_PROGRESS,
                TaskStatus.SUBMITTED_FOR_REVIEW
        );

        return employees.stream().map(emp -> {
            List<Task> tasks = taskRepository.findByAssignedToIdOrderByCreatedAtDesc(emp.getId());
            long pending = tasks.stream().filter(t -> t.getStatus() == TaskStatus.PENDING).count();
            long inProgress = tasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count();
            long inReview = tasks.stream().filter(t -> t.getStatus() == TaskStatus.SUBMITTED_FOR_REVIEW).count();
            long active = pending + inProgress + inReview;
            long highPriorityActive = tasks.stream()
                    .filter(t -> activeStatuses.contains(t.getStatus()) && t.getPriority() == TaskPriority.HIGH)
                    .count();
            long openBlockers = workBlockerRepository.countByEmployeeIdAndStatus(emp.getId(), BlockerStatus.OPEN);

            return EmployeeWorkloadResponse.builder()
                    .employeeId(emp.getId())
                    .userCode(emp.getUserCode())
                    .name(emp.getName())
                    .department(emp.getDepartment())
                    .activeTasks(active)
                    .pendingTasks(pending)
                    .inProgressTasks(inProgress)
                    .submittedForReviewTasks(inReview)
                    .highPriorityActiveTasks(highPriorityActive)
                    .openBlockers(openBlockers)
                    .overloaded(active >= HIGH_WORKLOAD_THRESHOLD)
                    .build();
        }).toList();
    }

    @Transactional(readOnly = true)
    public List<TaskReviewResponse> getReviews() {
        return taskReviewRepository.findAllByOrderByReviewedAtDesc().stream()
                .map(dtoMapper::toTaskReviewResponse)
                .toList();
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
