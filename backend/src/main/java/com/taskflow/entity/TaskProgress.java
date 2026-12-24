package com.taskflow.entity;

import com.taskflow.entity.enums.WorkMood;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "task_progress")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private User employee;

    @Column(name = "summary", nullable = false, columnDefinition = "TEXT")
    private String summary;

    @Column(name = "progress_pct", nullable = false)
    @Builder.Default
    private Integer progressPct = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "mood", nullable = false, length = 20)
    @Builder.Default
    private WorkMood mood = WorkMood.ON_TRACK;

    @Column(name = "progress_date", nullable = false)
    private LocalDate progressDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.progressDate == null) {
            this.progressDate = LocalDate.now();
        }
        if (this.progressPct == null) {
            this.progressPct = 0;
        }
        if (this.mood == null) {
            this.mood = WorkMood.ON_TRACK;
        }
    }
}
