package com.taskflow;

import com.taskflow.entity.User;
import com.taskflow.entity.enums.Role;
import com.taskflow.entity.enums.TaskStatus;
import com.taskflow.exception.InvalidTransitionException;
import com.taskflow.security.CustomUserDetails;
import com.taskflow.security.JwtProperties;
import com.taskflow.security.JwtTokenProvider;
import com.taskflow.security.TokenBlacklistService;
import com.taskflow.util.TaskWorkflowValidator;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class JwtAndWorkflowUnitTest {

    @Test
    void jwtTokenGenerationAndValidationWork() {
        JwtProperties props = new JwtProperties();
        props.setSecret("unit-test-secret-key-that-is-definitely-over-32-bytes");
        props.setExpirationMs(60_000L);

        JwtTokenProvider provider = new JwtTokenProvider(props);
        User user = User.builder()
                .id(1L)
                .userCode("mgr01")
                .name("Test Manager")
                .email("mgr@test.local")
                .passwordHash("hashed")
                .role(Role.MANAGER)
                .active(true)
                .build();

        String token = provider.generateToken(new CustomUserDetails(user));
        assertNotNull(token);
        assertTrue(provider.validateToken(token));
        assertEquals("mgr@test.local", provider.getEmailFromToken(token));
        assertFalse(provider.validateToken(token + "tampered"));
    }

    @Test
    void tokenBlacklistRevokesToken() {
        TokenBlacklistService blacklist = new TokenBlacklistService();
        assertFalse(blacklist.isRevoked("sample-token"));
        blacklist.revokeToken("sample-token", Instant.now().plusSeconds(60));
        assertTrue(blacklist.isRevoked("sample-token"));
    }

    @Test
    void workflowValidatorEnforcesAllowedTransitions() {
        assertDoesNotThrow(() -> TaskWorkflowValidator.validateEmployeeStatusTransition(TaskStatus.PENDING, TaskStatus.IN_PROGRESS));
        assertDoesNotThrow(() -> TaskWorkflowValidator.validateEmployeeStatusTransition(TaskStatus.IN_PROGRESS, TaskStatus.SUBMITTED_FOR_REVIEW));
        assertThrows(InvalidTransitionException.class,
                () -> TaskWorkflowValidator.validateEmployeeStatusTransition(TaskStatus.PENDING, TaskStatus.COMPLETED));
        assertThrows(InvalidTransitionException.class,
                () -> TaskWorkflowValidator.validateEmployeeStatusTransition(TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED));

        assertDoesNotThrow(() -> TaskWorkflowValidator.validateManagerStatusTransition(TaskStatus.SUBMITTED_FOR_REVIEW, TaskStatus.COMPLETED));
        assertDoesNotThrow(() -> TaskWorkflowValidator.validateManagerStatusTransition(TaskStatus.SUBMITTED_FOR_REVIEW, TaskStatus.IN_PROGRESS));
        assertThrows(InvalidTransitionException.class,
                () -> TaskWorkflowValidator.validateManagerStatusTransition(TaskStatus.PENDING, TaskStatus.COMPLETED));
    }
}
