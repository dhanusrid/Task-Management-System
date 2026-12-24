package com.taskflow.service;

import com.taskflow.dto.request.CreateBlockerRequest;
import com.taskflow.dto.request.CreateTaskProgressRequest;
import com.taskflow.dto.request.SubmitTaskRequest;
import com.taskflow.dto.request.UpdateTaskStatusRequest;
import com.taskflow.dto.response.*;
import com.taskflow.entity.Task;
import com.taskflow.entity.TaskProgress;
import com.taskflow.entity.User;
import com.taskflow.entity.WorkBlocker;
import com.taskflow.entity.enums.*;
import com.taskflow.exception.ForbiddenOperationException;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.mapper.DtoMapper;
import com.taskflow.repository.*;
import com.taskflow.security.SecurityUtils;
import com.taskflow.util.TaskWorkflowValidator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class EmployeeService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TaskProgressRepository taskProgressRepository;
    private final WorkBlockerRepository workBlockerRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;
    private final DtoMapper dtoMapper;

    public EmployeeService(TaskRepository taskRepository,
                           UserRepository userRepository,
                           TaskProgressRepository taskProgressRepository,
                           WorkBlockerRepository workBlockerRepository,
                           NotificationRepository notificationRepository,
                           NotificationService notificationService,
                           DtoMapper dtoMapper) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.taskProgressRepository = taskProgressRepository;
        this.workBlockerRepository = workBlockerRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
        this.dtoMapper = dtoMapper;
    }

    @Transactional(readOnly = true)
    public EmployeeDashboardResponse getDashboard() {
        Long employeeId = SecurityUtils.getCurrentUserId();
        List<Task> tasks = taskRepository.findByAssignedToIdOrderByCreatedAtDesc(employeeId);

        long total = tasks.size();
        long pending = tasks.stream().filter(t -> t.getStatus() == TaskStatus.PENDING).count();
        long inProgress = tasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count();
        long inReview = tasks.stream().filter(t -> t.getStatus() == TaskStatus.SUBMITTED_FOR_REVIEW).count();
        long completed = tasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        long openBlockers = workBlockerRepository.countByEmployeeIdAndStatus(employeeId, BlockerStatus.OPEN);
        long unreadNotifications = notificationRepository.countByRecipientIdAndIsReadFalse(employeeId);
        double rate = total == 0 ? 0.0 : Math.round(((completed * 100.0) / total) * 100.0) / 100.0;

        List<TaskResponse> recentTasks = tasks.stream()
                .limit(5)
                .map(dtoMapper::toTaskResponse)
                .toList();

        return EmployeeDashboardResponse.builder()
                .totalAssigned(total)
                .pendingTasks(pending)
                .inProgressTasks(inProgress)
                .submittedForReviewTasks(inReview)
                .completedTasks(completed)
                .openBlockers(openBlockers)
                .unreadNotifications(unreadNotifications)
                .completionRate(rate)
                .recentTasks(recentTasks)
                .build();
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getMyTasks() {
        Long employeeId = SecurityUtils.getCurrentUserId();
        return taskRepository.findByAssignedToIdOrderByCreatedAtDesc(employeeId).stream()
                .map(dtoMapper::toTaskResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse getMyTaskById(Long taskId) {
        return dtoMapper.toTaskResponse(findOwnedTask(taskId));
    }

    @Transactional
    public TaskResponse updateMyTaskStatus(Long taskId, UpdateTaskStatusRequest request) {
        Task task = findOwnedTask(taskId);
        TaskWorkflowValidator.validateEmployeeStatusTransition(task.getStatus(), request.getStatus());
        task.setStatus(request.getStatus());
        if (request.getStatus() == TaskStatus.SUBMITTED_FOR_REVIEW) {
            task.setSubmittedAt(LocalDateTime.now());
            notificationService.notifyUser(
                    task.getCreatedBy(),
                    "Task Submitted for Review",
                    task.getAssignedTo().getName() + " submitted " + task.getTaskCode() + " for review.",
                    NotificationType.TASK_SUBMITTED,
                    task
            );
        }
        return dtoMapper.toTaskResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse submitTaskForReview(Long taskId, SubmitTaskRequest request) {
        Task task = findOwnedTask(taskId);
        TaskWorkflowValidator.validateCanSubmitForReview(task.getStatus());

        String note = (request != null && request.getSubmissionNote() != null)
                ? request.getSubmissionNote().trim()
                : "";

        task.setStatus(TaskStatus.SUBMITTED_FOR_REVIEW);
        task.setSubmissionNote(note);
        task.setSubmittedAt(LocalDateTime.now());
        Task saved = taskRepository.save(task);

        notificationService.notifyUser(
                saved.getCreatedBy(),
                "Task Submitted for Review",
                saved.getAssignedTo().getName() + " submitted " + saved.getTaskCode() + ": " + saved.getTitle(),
                NotificationType.TASK_SUBMITTED,
                saved
        );

        return dtoMapper.toTaskResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getCompletedTasks() {
        Long employeeId = SecurityUtils.getCurrentUserId();
        return taskRepository.findByAssignedToIdAndStatusOrderByUpdatedAtDesc(employeeId, TaskStatus.COMPLETED)
                .stream()
                .map(dtoMapper::toTaskResponse)
                .toList();
    }

    @Transactional
    public TaskProgressResponse addTaskProgress(Long taskId, CreateTaskProgressRequest request) {
        Task task = findOwnedTask(taskId);
        User employee = findCurrentEmployee();

        TaskProgress progress = TaskProgress.builder()
                .task(task)
                .employee(employee)
                .summary(request.getSummary().trim())
                .progressPct(request.getProgressPct())
                .mood(request.getMood() != null ? request.getMood() : WorkMood.ON_TRACK)
                .progressDate(request.getProgressDate() != null ? request.getProgressDate() : LocalDate.now())
                .build();

        return dtoMapper.toTaskProgressResponse(taskProgressRepository.save(progress));
    }

    @Transactional(readOnly = true)
    public List<TaskProgressResponse> getTaskProgress(Long taskId) {
        Task task = findOwnedTask(taskId);
        return taskProgressRepository.findByTaskIdOrderByCreatedAtDesc(task.getId()).stream()
                .map(dtoMapper::toTaskProgressResponse)
                .toList();
    }

    @Transactional
    public WorkBlockerResponse reportBlocker(Long taskId, CreateBlockerRequest request) {
        Task task = findOwnedTask(taskId);
        User employee = findCurrentEmployee();

        WorkBlocker blocker = WorkBlocker.builder()
                .task(task)
                .employee(employee)
                .title(request.getTitle().trim())
                .description(request.getDescription().trim())
                .severity(request.getSeverity() != null ? request.getSeverity() : TaskPriority.MEDIUM)
                .status(BlockerStatus.OPEN)
                .build();

        WorkBlocker saved = workBlockerRepository.save(blocker);

        notificationService.notifyUser(
                task.getCreatedBy(),
                "Work Blocker Reported",
                employee.getName() + " reported a blocker on " + task.getTaskCode() + ": " + saved.getTitle(),
                NotificationType.BLOCKER_REPORTED,
                task
        );

        return dtoMapper.toWorkBlockerResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<WorkBlockerResponse> getMyBlockers() {
        Long employeeId = SecurityUtils.getCurrentUserId();
        return workBlockerRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId).stream()
                .map(dtoMapper::toWorkBlockerResponse)
                .toList();
    }

    private Task findOwnedTask(Long taskId) {
        Long employeeId = SecurityUtils.getCurrentUserId();
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
        if (task.getAssignedTo() == null || !task.getAssignedTo().getId().equals(employeeId)) {
            throw new ForbiddenOperationException("Access denied: this task is not assigned to you.");
        }
        return task;
    }

    private User findCurrentEmployee() {
        Long employeeId = SecurityUtils.getCurrentUserId();
        return userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee account not found."));
    }
}
