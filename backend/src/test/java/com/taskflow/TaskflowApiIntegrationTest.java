package com.taskflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskflow.entity.User;
import com.taskflow.entity.enums.Role;
import com.taskflow.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TaskflowApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private TaskProgressRepository taskProgressRepository;

    @Autowired
    private TaskReviewRepository taskReviewRepository;

    @Autowired
    private WorkBlockerRepository workBlockerRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User manager;
    private User empOne;
    private User empTwo;

    @BeforeEach
    void setUp() {
        notificationRepository.deleteAll();
        workBlockerRepository.deleteAll();
        taskReviewRepository.deleteAll();
        taskProgressRepository.deleteAll();
        taskRepository.deleteAll();
        userRepository.deleteAll();

        manager = userRepository.save(User.builder()
                .userCode("mgr01")
                .name("Manager One")
                .email("manager@taskflow.test")
                .passwordHash(passwordEncoder.encode("MgrPass#1"))
                .role(Role.MANAGER)
                .title("Engineering Manager")
                .department("Engineering")
                .active(true)
                .build());

        empOne = userRepository.save(User.builder()
                .userCode("emp01")
                .name("Employee One")
                .email("emp1@taskflow.test")
                .passwordHash(passwordEncoder.encode("EmpPass#1"))
                .role(Role.EMPLOYEE)
                .title("Developer")
                .department("Engineering")
                .active(true)
                .build());

        empTwo = userRepository.save(User.builder()
                .userCode("emp02")
                .name("Employee Two")
                .email("emp2@taskflow.test")
                .passwordHash(passwordEncoder.encode("EmpPass#2"))
                .role(Role.EMPLOYEE)
                .title("QA Analyst")
                .department("QA")
                .active(true)
                .build());
    }

    private String loginAndGetToken(String identifier, String password) throws Exception {
        String body = """
                {
                  "identifier": "%s",
                  "password": "%s"
                }
                """.formatted(identifier, password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.user.passwordHash").doesNotExist())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("token").asText();
    }

    @Test
    void authenticationMeAndLogoutWork() throws Exception {
        String token = loginAndGetToken(manager.getEmail(), "MgrPass#1");

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(manager.getEmail()))
                .andExpect(jsonPath("$.data.role").value("MANAGER"));

        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Token must be rejected after logout
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void roleBasedAuthorizationEnforced() throws Exception {
        String empToken = loginAndGetToken(empOne.getEmail(), "EmpPass#1");
        String mgrToken = loginAndGetToken(manager.getEmail(), "MgrPass#1");

        mockMvc.perform(get("/api/manager/employees")
                        .header("Authorization", "Bearer " + empToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        mockMvc.perform(get("/api/employee/dashboard")
                        .header("Authorization", "Bearer " + mgrToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));

        mockMvc.perform(get("/api/manager/employees"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void managerEmployeeCrudWorks() throws Exception {
        String mgrToken = loginAndGetToken(manager.getEmail(), "MgrPass#1");

        String createBody = """
                {
                  "userCode": "emp03",
                  "name": "Employee Three",
                  "email": "emp3@taskflow.test",
                  "password": "TempPass#3",
                  "title": "UI Developer",
                  "department": "Design"
                }
                """;

        MvcResult createRes = mockMvc.perform(post("/api/manager/employees")
                        .header("Authorization", "Bearer " + mgrToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.userCode").value("emp03"))
                .andReturn();

        long createdId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(get("/api/manager/employees/" + createdId)
                        .header("Authorization", "Bearer " + mgrToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Employee Three"));

        mockMvc.perform(put("/api/manager/employees/" + createdId)
                        .header("Authorization", "Bearer " + mgrToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\": \"Senior UI Developer\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Senior UI Developer"));

        mockMvc.perform(delete("/api/manager/employees/" + createdId)
                        .header("Authorization", "Bearer " + mgrToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void completeTaskWorkflowAndEmployeeIsolation() throws Exception {
        String mgrToken = loginAndGetToken(manager.getEmail(), "MgrPass#1");
        String empOneToken = loginAndGetToken(empOne.getEmail(), "EmpPass#1");
        String empTwoToken = loginAndGetToken(empTwo.getEmail(), "EmpPass#2");

        // Manager creates unassigned task
        String createTaskBody = """
                {
                  "title": "Implement JWT Auth",
                  "description": "Build and verify stateless JWT endpoints",
                  "priority": "HIGH",
                  "dueDate": "2026-12-31"
                }
                """;

        MvcResult createTaskRes = mockMvc.perform(post("/api/manager/tasks")
                        .header("Authorization", "Bearer " + mgrToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createTaskBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andReturn();

        long taskId = objectMapper.readTree(createTaskRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Manager assigns task to Employee One
        mockMvc.perform(put("/api/manager/tasks/" + taskId + "/assign")
                        .header("Authorization", "Bearer " + mgrToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"employeeId\": " + empOne.getId() + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.assignedToId").value(empOne.getId()));

        // Employee Two MUST NOT access Employee One's task
        mockMvc.perform(get("/api/employee/tasks/" + taskId)
                        .header("Authorization", "Bearer " + empTwoToken))
                .andExpect(status().isForbidden());

        // Employee One cannot skip PENDING -> COMPLETED
        mockMvc.perform(put("/api/employee/tasks/" + taskId + "/status")
                        .header("Authorization", "Bearer " + empOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"COMPLETED\"}"))
                .andExpect(status().isBadRequest());

        // Employee One moves PENDING -> IN_PROGRESS
        mockMvc.perform(put("/api/employee/tasks/" + taskId + "/status")
                        .header("Authorization", "Bearer " + empOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"IN_PROGRESS\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"));

        // Employee One adds progress & blocker
        mockMvc.perform(post("/api/employee/tasks/" + taskId + "/progress")
                        .header("Authorization", "Bearer " + empOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"summary\": \"Auth filter wired\", \"progressPct\": 60, \"mood\": \"FOCUSED\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.progressPct").value(60));

        mockMvc.perform(post("/api/employee/tasks/" + taskId + "/blockers")
                        .header("Authorization", "Bearer " + empOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\": \"CORS clarification\", \"description\": \"Confirm prod origin\", \"severity\": \"MEDIUM\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("OPEN"));

        // Employee One submits task for review
        mockMvc.perform(post("/api/employee/tasks/" + taskId + "/submit")
                        .header("Authorization", "Bearer " + empOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"submissionNote\": \"Ready for review\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SUBMITTED_FOR_REVIEW"));

        // Manager requests changes -> IN_PROGRESS
        mockMvc.perform(post("/api/manager/tasks/" + taskId + "/request-changes")
                        .header("Authorization", "Bearer " + mgrToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"feedback\": \"Add negative auth test\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"));

        // Employee resubmits and manager approves -> COMPLETED
        mockMvc.perform(post("/api/employee/tasks/" + taskId + "/submit")
                        .header("Authorization", "Bearer " + empOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"submissionNote\": \"Added tests\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/manager/tasks/" + taskId + "/approve")
                        .header("Authorization", "Bearer " + mgrToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"feedback\": \"Approved!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        // Verify completed tasks, reviews, dashboard stats, and notifications
        mockMvc.perform(get("/api/employee/completed-tasks")
                        .header("Authorization", "Bearer " + empOneToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)));

        mockMvc.perform(get("/api/manager/reviews")
                        .header("Authorization", "Bearer " + mgrToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)));

        mockMvc.perform(get("/api/manager/dashboard/stats")
                        .header("Authorization", "Bearer " + mgrToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.completedTasks").value(1))
                .andExpect(jsonPath("$.data.openBlockers").value(1));

        MvcResult notifRes = mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + empOneToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", not(empty())))
                .andReturn();

        long notifId = objectMapper.readTree(notifRes.getResponse().getContentAsString())
                .path("data").get(0).path("id").asLong();

        mockMvc.perform(put("/api/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + empOneToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isRead").value(true));
    }
}
