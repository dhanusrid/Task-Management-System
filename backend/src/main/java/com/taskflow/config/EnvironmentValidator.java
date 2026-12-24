package com.taskflow.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationEnvironmentPreparedEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
@Profile("!test")
public class EnvironmentValidator {

    private final Environment environment;

    @Value("${spring.datasource.url:}")
    private String dbUrl;

    @Value("${spring.datasource.username:}")
    private String dbUsername;

    @Value("${spring.datasource.password:}")
    private String dbPassword;

    @Value("${app.jwt.secret:}")
    private String jwtSecret;

    public EnvironmentValidator(Environment environment) {
        this.environment = environment;
    }

    @PostConstruct
    public void validateRequiredVariables() {
        List<String> errors = new ArrayList<>();

        if (isBlank(dbUrl)) {
            errors.add("DB_URL is missing. Example: jdbc:mysql://localhost:3306/taskflow_db");
        }
        if (isBlank(dbUsername) || "your_mysql_username".equalsIgnoreCase(dbUsername.trim())) {
            errors.add("DB_USERNAME is missing or still set to a placeholder value.");
        }
        if (isBlank(dbPassword) || "your_mysql_password".equalsIgnoreCase(dbPassword.trim())) {
            errors.add("DB_PASSWORD is missing or still set to a placeholder value.");
        }
        if (isBlank(jwtSecret) || jwtSecret.trim().length() < 32
                || jwtSecret.contains("replace_with_a_secure_random_secret")) {
            errors.add("JWT_SECRET must be set to a secure random string of at least 32 characters.");
        }

        if (!errors.isEmpty()) {
            String message = "Missing or invalid required environment variables:\n - "
                    + String.join("\n - ", errors);
            log.error(message);
            throw new IllegalStateException(message);
        }

        log.info("Environment configuration validated for active profiles: {}",
                String.join(", ", environment.getActiveProfiles().length == 0
                        ? new String[]{"default"}
                        : environment.getActiveProfiles()));
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
