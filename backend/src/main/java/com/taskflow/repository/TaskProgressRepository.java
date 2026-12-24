package com.taskflow.repository;

import com.taskflow.entity.TaskProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskProgressRepository extends JpaRepository<TaskProgress, Long> {

    List<TaskProgress> findByTaskIdOrderByCreatedAtDesc(Long taskId);

    List<TaskProgress> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);

    List<TaskProgress> findByTaskIdAndEmployeeIdOrderByCreatedAtDesc(Long taskId, Long employeeId);
}
