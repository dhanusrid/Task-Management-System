package com.taskflow.service;

import com.taskflow.dto.request.CreateEmployeeRequest;
import com.taskflow.dto.request.UpdateEmployeeRequest;
import com.taskflow.dto.response.UserResponse;
import com.taskflow.entity.User;
import com.taskflow.entity.enums.Role;
import com.taskflow.exception.ConflictException;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.mapper.DtoMapper;
import com.taskflow.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ManagerEmployeeService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DtoMapper dtoMapper;

    public ManagerEmployeeService(UserRepository userRepository,
                                  PasswordEncoder passwordEncoder,
                                  DtoMapper dtoMapper) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.dtoMapper = dtoMapper;
    }

    @Transactional
    public UserResponse createEmployee(CreateEmployeeRequest request) {
        String userCode = request.getUserCode().trim();
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByUserCodeIgnoreCase(userCode)) {
            throw new ConflictException("User code already exists: " + userCode);
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email already exists: " + email);
        }

        User employee = User.builder()
                .userCode(userCode)
                .name(request.getName().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.EMPLOYEE)
                .title(trimToNull(request.getTitle()))
                .department(trimToNull(request.getDepartment()))
                .active(Boolean.TRUE)
                .build();

        return dtoMapper.toUserResponse(userRepository.save(employee));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllEmployees() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.EMPLOYEE).stream()
                .map(dtoMapper::toUserResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserResponse getEmployeeById(Long id) {
        return dtoMapper.toUserResponse(findEmployee(id));
    }

    @Transactional
    public UserResponse updateEmployee(Long id, UpdateEmployeeRequest request) {
        User employee = findEmployee(id);

        if (request.getName() != null && !request.getName().isBlank()) {
            employee.setName(request.getName().trim());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            String newEmail = request.getEmail().trim().toLowerCase();
            if (!newEmail.equalsIgnoreCase(employee.getEmail())
                    && userRepository.existsByEmailIgnoreCase(newEmail)) {
                throw new ConflictException("Email already exists: " + newEmail);
            }
            employee.setEmail(newEmail);
        }
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            employee.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }
        if (request.getTitle() != null) {
            employee.setTitle(trimToNull(request.getTitle()));
        }
        if (request.getDepartment() != null) {
            employee.setDepartment(trimToNull(request.getDepartment()));
        }
        if (request.getActive() != null) {
            employee.setActive(request.getActive());
        }

        return dtoMapper.toUserResponse(userRepository.save(employee));
    }

    @Transactional
    public void deleteEmployee(Long id) {
        User employee = findEmployee(id);
        userRepository.delete(employee);
    }

    private User findEmployee(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        if (user.getRole() != Role.EMPLOYEE) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }
        return user;
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
