package com.taskflow.repository;

import com.taskflow.entity.Task;
import com.taskflow.entity.enums.TaskPriority;
import com.taskflow.entity.enums.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {

    Optional<Task> findByTaskCodeIgnoreCase(String taskCode);

    List<Task> findAllByOrderByCreatedAtDesc();

    List<Task> findByAssignedToIdOrderByCreatedAtDesc(Long employeeId);

    List<Task> findByAssignedToIdAndStatusOrderByUpdatedAtDesc(Long employeeId, TaskStatus status);

    List<Task> findByStatusOrderByUpdatedAtDesc(TaskStatus status);

    List<Task> findByPriorityOrderByCreatedAtDesc(TaskPriority priority);

    long countByStatus(TaskStatus status);

    long countByPriority(TaskPriority priority);

    long countByAssignedToId(Long employeeId);

    long countByAssignedToIdAndStatus(Long employeeId, TaskStatus status);

    long countByAssignedToIdAndStatusIn(Long employeeId, List<TaskStatus> statuses);

    @Query("SELECT t FROM Task t WHERE t.id = :id AND t.assignedTo.id = :employeeId")
    Optional<Task> findByIdAndAssignedToId(@Param("id") Long id, @Param("employeeId") Long employeeId);
}
