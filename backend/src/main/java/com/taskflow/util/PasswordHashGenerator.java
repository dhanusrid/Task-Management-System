package com.taskflow.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * CLI helper to generate a BCrypt password hash for creating the initial MANAGER account.
 * Usage: Pass the plaintext password as an environment variable TASKFLOW_RAW_PASSWORD
 * or as the first CLI argument.
 */
public final class PasswordHashGenerator {

    private PasswordHashGenerator() {
    }

    public static void main(String[] args) {
        String raw = System.getenv("TASKFLOW_RAW_PASSWORD");
        if ((raw == null || raw.isBlank()) && args.length > 0) {
            raw = args[0];
        }
        if (raw == null || raw.isBlank()) {
            System.err.println("Provide a password via TASKFLOW_RAW_PASSWORD env var or CLI argument.");
            System.exit(1);
        }
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        System.out.println(encoder.encode(raw));
    }
}
