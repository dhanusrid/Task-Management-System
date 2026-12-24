package com.taskflow.repository;

import com.taskflow.entity.WorkBlocker;
import com.taskflow.entity.enums.BlockerStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkBlockerRepository extends JpaRepository<WorkBlocker, Long> {

    List<WorkBlocker> findAllByOrderByCreatedAtDesc();

    List<WorkBlocker> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);

    List<WorkBlocker> findByTaskIdOrderByCreatedAtDesc(Long taskId);

    List<WorkBlocker> findByStatusOrderByCreatedAtDesc(BlockerStatus status);

    long countByStatus(BlockerStatus status);

    long countByEmployeeIdAndStatus(Long employeeId, BlockerStatus status);
}
