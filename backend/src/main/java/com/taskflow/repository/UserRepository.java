package com.taskflow.repository;

import com.taskflow.entity.User;
import com.taskflow.entity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByUserCodeIgnoreCase(String userCode);

    Optional<User> findByEmailIgnoreCaseOrUserCodeIgnoreCase(String email, String userCode);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByUserCodeIgnoreCase(String userCode);

    List<User> findByRoleOrderByCreatedAtDesc(Role role);

    List<User> findByRoleAndActiveTrueOrderByNameAsc(Role role);

    long countByRole(Role role);

    long countByRoleAndActiveTrue(Role role);
}
