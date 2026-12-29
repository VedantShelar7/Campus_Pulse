package com.campuspulse.util;

import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Centralized JDBC connection factory for Campus Pulse.
 * Reads defaults from db.properties and supports environment variable overrides.
 */
public final class DatabaseConnection {

    private static final String DEFAULT_URL =
            "jdbc:mysql://localhost:3306/campus_pulse_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata&useUnicode=true&characterEncoding=UTF-8";
    private static final String DEFAULT_USER = "root";
    private static final String DEFAULT_PASSWORD = "";

    private static final String dbUrl;
    private static final String dbUser;
    private static final String dbPassword;

    static {
        Properties props = new Properties();
        try (InputStream in = DatabaseConnection.class.getClassLoader().getResourceAsStream("db.properties")) {
            if (in != null) {
                props.load(in);
            }
        } catch (IOException e) {
            throw new ExceptionInInitializerError("Failed to load db.properties: " + e.getMessage());
        }

        dbUrl = resolveSetting("CAMPUS_PULSE_DB_URL", props.getProperty("db.url"), DEFAULT_URL);
        dbUser = resolveSetting("CAMPUS_PULSE_DB_USER", props.getProperty("db.user"), DEFAULT_USER);
        dbPassword = resolveSetting("CAMPUS_PULSE_DB_PASSWORD", props.getProperty("db.password"), DEFAULT_PASSWORD);

        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new ExceptionInInitializerError("MySQL JDBC Driver not found: " + e.getMessage());
        }
    }

    private DatabaseConnection() {
    }

    private static String resolveSetting(String envKey, String propValue, String fallback) {
        String envValue = System.getenv(envKey);
        if (envValue != null) {
            return envValue;
        }
        return propValue != null ? propValue : fallback;
    }

    /**
     * Opens a new JDBC connection to campus_pulse_db.
     */
    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(dbUrl, dbUser, dbPassword);
    }

    /**
     * Rolls back an active transaction safely without masking an existing exception.
     */
    public static void rollbackQuietly(Connection conn) {
        if (conn != null) {
            try {
                if (!conn.getAutoCommit()) {
                    conn.rollback();
                }
            } catch (SQLException ignored) {
                // Intentionally ignored during cleanup
            }
        }
    }
}
