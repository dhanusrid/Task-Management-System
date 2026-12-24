package com.taskflow.service;

import com.taskflow.dto.request.AssignTaskRequest;
import com.taskflow.dto.request.CreateTaskRequest;
import com.taskflow.dto.request.ReviewTaskRequest;
import com.taskflow.dto.request.UpdateTaskRequest;
import com.taskflow.dto.response.TaskResponse;
import com.taskflow.entity.Task;
import com.taskflow.entity.TaskReview;
import com.taskflow.entity.User;
import com.taskflow.entity.enums.*;
import com.taskflow.exception.BadRequestException;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.mapper.DtoMapper;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.TaskReviewRepository;
import com.taskflow.repository.UserRepository;
import com.taskflow.security.SecurityUtils;
import com.taskflow.util.TaskWorkflowValidator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ManagerTaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TaskReviewRepository taskReviewRepository;
    private final NotificationService notificationService;
    private final DtoMapper dtoMapper;

    public ManagerTaskService(TaskRepository taskRepository,
                              UserRepository userRepository,
                              TaskReviewRepository taskReviewRepository,
                              NotificationService notificationService,
                              DtoMapper dtoMapper) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.taskReviewRepository = taskReviewRepository;
        this.notificationService = notificationService;
        this.dtoMapper = dtoMapper;
    }

    @Transactional
    public TaskResponse createTask(CreateTaskRequest request) {
        User manager = findCurrentManager();
        User assignee = null;
        if (request.getAssignedToId() != null) {
            assignee = findActiveEmployee(request.getAssignedToId());
        }

        Task task = Task.builder()
                .taskCode(generateTaskCode())
                .title(request.getTitle().trim())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .priority(request.getPriority() != null ? request.getPriority() : TaskPriority.MEDIUM)
                .status(TaskStatus.PENDING)
                .dueDate(request.getDueDate())
                .assignedTo(assignee)
                .createdBy(manager)
                .build();

        Task saved = taskRepository.save(task);

        if (assignee != null) {
            notificationService.notifyUser(
                    assignee,
                    "New Task Assigned",
                    "You have been assigned task " + saved.getTaskCode() + ": " + saved.getTitle(),
                    NotificationType.TASK_ASSIGNED,
                    saved
            );
        }

        return dtoMapper.toTaskResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getAllTasks(TaskStatus status, TaskPriority priority) {
        List<Task> tasks;
        if (status != null) {
            tasks = taskRepository.findByStatusOrderByUpdatedAtDesc(status);
        } else if (priority != null) {
            tasks = taskRepository.findByPriorityOrderByCreatedAtDesc(priority);
        } else {
            tasks = taskRepository.findAllByOrderByCreatedAtDesc();
        }
        return tasks.stream()
                .filter(t -> status == null || t.getStatus() == status)
                .filter(t -> priority == null || t.getPriority() == priority)
                .map(dtoMapper::toTaskResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse getTaskById(Long id) {
        return dtoMapper.toTaskResponse(findTask(id));
    }

    @Transactional
    public TaskResponse updateTask(Long id, UpdateTaskRequest request) {
        Task task = findTask(id);

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            task.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null) {
            task.setDescription(request.getDescription().trim());
        }
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        if (request.getDueDate() != null) {
            task.setDueDate(request.getDueDate());
        }
        if (request.getStatus() != null) {
            TaskWorkflowValidator.validateManagerStatusTransition(task.getStatus(), request.getStatus());
            task.setStatus(request.getStatus());
        }
        if (request.getAssignedToId() != null) {
            User assignee = findActiveEmployee(request.getAssignedToId());
            task.setAssignedTo(assignee);
            notificationService.notifyUser(
                    assignee,
                    "Task Assigned",
                    "Task " + task.getTaskCode() + " (" + task.getTitle() + ") has been assigned to you.",
                    NotificationType.TASK_ASSIGNED,
                    task
            );
        }

        Task saved = taskRepository.save(task);
        return dtoMapper.toTaskResponse(saved);
    }

    @Transactional
    public void deleteTask(Long id) {
        Task task = findTask(id);
        taskRepository.delete(task);
    }

    @Transactional
    public TaskResponse assignTask(Long taskId, AssignTaskRequest request) {
        Task task = findTask(taskId);
        User employee = findActiveEmployee(request.getEmployeeId());
        task.setAssignedTo(employee);
        Task saved = taskRepository.save(task);

        notificationService.notifyUser(
                employee,
                "Task Assigned",
                "You have been assigned task " + saved.getTaskCode() + ": " + saved.getTitle(),
                NotificationType.TASK_ASSIGNED,
                saved
        );

        return dtoMapper.toTaskResponse(saved);
    }

    @Transactional
    public TaskResponse approveTask(Long taskId, ReviewTaskRequest request) {
        Task task = findTask(taskId);
        TaskWorkflowValidator.validateCanReview(task.getStatus());
        User manager = findCurrentManager();

        String feedback = (request != null && request.getFeedback() != null && !request.getFeedback().isBlank())
                ? request.getFeedback().trim()
                : "Approved and verified.";

        LocalDateTime now = LocalDateTime.now();
        task.setStatus(TaskStatus.COMPLETED);
        task.setReviewFeedback(feedback);
        task.setReviewedAt(now);
        task.setReviewedBy(manager);
        Task saved = taskRepository.save(task);

        TaskReview review = TaskReview.builder()
                .task(saved)
                .reviewer(manager)
                .decision(ReviewDecision.APPROVED)
                .feedback(feedback)
                .reviewedAt(now)
                .build();
        taskReviewRepository.save(review);

        notificationService.notifyUser(
                saved.getAssignedTo(),
                "Task Approved",
                "Your submission for " + saved.getTaskCode() + " (" + saved.getTitle() + ") was approved.",
                NotificationType.TASK_APPROVED,
                saved
        );

        return dtoMapper.toTaskResponse(saved);
    }

    @Transactional
    public TaskResponse requestChanges(Long taskId, ReviewTaskRequest request) {
        Task task = findTask(taskId);
        TaskWorkflowValidator.validateCanReview(task.getStatus());
        User manager = findCurrentManager();

        String feedback = (request != null && request.getFeedback() != null && !request.getFeedback().isBlank())
                ? request.getFeedback().trim()
                : "Please revise and resubmit for review.";

        LocalDateTime now = LocalDateTime.now();
        task.setStatus(TaskStatus.IN_PROGRESS);
        task.setReviewFeedback(feedback);
        task.setReviewedAt(now);
        task.setReviewedBy(manager);
        Task saved = taskRepository.save(task);

        TaskReview review = TaskReview.builder()
                .task(saved)
                .reviewer(manager)
                .decision(ReviewDecision.CHANGES_REQUESTED)
                .feedback(feedback)
                .reviewedAt(now)
                .build();
        taskReviewRepository.save(review);

        notificationService.notifyUser(
                saved.getAssignedTo(),
                "Changes Requested",
                "Changes requested on " + saved.getTaskCode() + " (" + saved.getTitle() + "): " + feedback,
                NotificationType.CHANGES_REQUESTED,
                saved
        );

        return dtoMapper.toTaskResponse(saved);
    }

    private Task findTask(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
    }

    private User findActiveEmployee(Long employeeId) {
        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));
        if (employee.getRole() != Role.EMPLOYEE) {
            throw new BadRequestException("Tasks can only be assigned to users with role EMPLOYEE.");
        }
        if (!Boolean.TRUE.equals(employee.getActive())) {
            throw new BadRequestException("Cannot assign a task to an inactive employee.");
        }
        return employee;
    }

    private User findCurrentManager() {
        Long managerId = SecurityUtils.getCurrentUserId();
        return userRepository.findById(managerId)
                .orElseThrow(() -> new ResourceNotFoundException("Manager account not found."));
    }

    private String generateTaskCode() {
        String candidate;
        do {
            String suffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            candidate = "TF-" + suffix;
        } while (taskRepository.findByTaskCodeIgnoreCase(candidate).isPresent());
        return candidate;
    }
}
