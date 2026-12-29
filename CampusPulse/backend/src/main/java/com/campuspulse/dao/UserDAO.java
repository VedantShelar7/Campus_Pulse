package com.campuspulse.dao;

import com.campuspulse.model.User;
import com.campuspulse.util.DatabaseConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * Data Access Object for users table operations using JDBC PreparedStatements.
 */
public class UserDAO {

    public User findByEmail(String email) throws SQLException {
        String sql = "SELECT user_id, full_name, email, student_id, department, year_of_study, " +
                     "password_hash, role, account_status, created_at " +
                     "FROM users WHERE LOWER(email) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email.trim());
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapUser(rs) : null;
            }
        }
    }

    public User findById(int userId) throws SQLException {
        String sql = "SELECT user_id, full_name, email, student_id, department, year_of_study, " +
                     "password_hash, role, account_status, created_at " +
                     "FROM users WHERE user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapUser(rs) : null;
            }
        }
    }

    public boolean emailExists(String email) throws SQLException {
        String sql = "SELECT 1 FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email.trim());
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    public boolean studentIdExists(String studentId, Integer excludeUserId) throws SQLException {
        if (studentId == null || studentId.trim().isEmpty()) {
            return false;
        }
        String sql = excludeUserId == null
                ? "SELECT 1 FROM users WHERE LOWER(student_id) = LOWER(?) LIMIT 1"
                : "SELECT 1 FROM users WHERE LOWER(student_id) = LOWER(?) AND user_id <> ? LIMIT 1";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, studentId.trim());
            if (excludeUserId != null) {
                ps.setInt(2, excludeUserId);
            }
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    public User createStudent(User user) throws SQLException {
        String sql = "INSERT INTO users (full_name, email, student_id, department, year_of_study, " +
                     "password_hash, role, account_status) VALUES (?, ?, ?, ?, ?, ?, 'STUDENT', 'ACTIVE')";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, user.getFullName());
            ps.setString(2, user.getEmail().toLowerCase());
            ps.setString(3, user.getStudentId());
            ps.setString(4, user.getDepartment());
            ps.setString(5, user.getYearOfStudy());
            ps.setString(6, user.getPasswordHash());
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    return findById(keys.getInt(1));
                }
            }
        }
        throw new SQLException("Failed to retrieve generated user ID");
    }

    public boolean updateProfile(int userId, String fullName, String studentId,
                                 String department, String yearOfStudy) throws SQLException {
        String sql = "UPDATE users SET full_name = ?, student_id = ?, department = ?, year_of_study = ? " +
                     "WHERE user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, fullName);
            ps.setString(2, studentId);
            ps.setString(3, department);
            ps.setString(4, yearOfStudy);
            ps.setInt(5, userId);
            return ps.executeUpdate() > 0;
        }
    }

    public boolean updatePasswordHash(int userId, String passwordHash) throws SQLException {
        String sql = "UPDATE users SET password_hash = ? WHERE user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, passwordHash);
            ps.setInt(2, userId);
            return ps.executeUpdate() > 0;
        }
    }

    public List<User> findStudents(String search, String department, String status) throws SQLException {
        StringBuilder sql = new StringBuilder(
                "SELECT u.user_id, u.full_name, u.email, u.student_id, u.department, u.year_of_study, " +
                "u.role, u.account_status, u.created_at, COUNT(v.vote_id) AS votes_count " +
                "FROM users u " +
                "LEFT JOIN votes v ON u.user_id = v.user_id " +
                "WHERE u.role = 'STUDENT' ");
        List<Object> params = new ArrayList<>();

        if (search != null && !search.trim().isEmpty()) {
            sql.append("AND (LOWER(u.full_name) LIKE ? OR LOWER(u.email) LIKE ? OR LOWER(u.student_id) LIKE ?) ");
            String like = "%" + search.trim().toLowerCase() + "%";
            params.add(like);
            params.add(like);
            params.add(like);
        }
        if (department != null && !department.trim().isEmpty() && !"ALL".equalsIgnoreCase(department.trim())) {
            sql.append("AND u.department = ? ");
            params.add(department.trim());
        }
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status.trim())) {
            sql.append("AND u.account_status = ? ");
            params.add(status.trim().toUpperCase());
        }

        sql.append("GROUP BY u.user_id, u.full_name, u.email, u.student_id, u.department, u.year_of_study, " +
                   "u.role, u.account_status, u.created_at " +
                   "ORDER BY u.created_at DESC");

        List<User> list = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    User u = new User();
                    u.setUserId(rs.getInt("user_id"));
                    u.setFullName(rs.getString("full_name"));
                    u.setEmail(rs.getString("email"));
                    u.setStudentId(rs.getString("student_id"));
                    u.setDepartment(rs.getString("department"));
                    u.setYearOfStudy(rs.getString("year_of_study"));
                    u.setRole(rs.getString("role"));
                    u.setAccountStatus(rs.getString("account_status"));
                    u.setCreatedAt(rs.getTimestamp("created_at"));
                    u.setVotesCount(rs.getInt("votes_count"));
                    list.add(u);
                }
            }
        }
        return list;
    }

    public boolean updateAccountStatus(int userId, String status) throws SQLException {
        String sql = "UPDATE users SET account_status = ? WHERE user_id = ? AND role = 'STUDENT'";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, userId);
            return ps.executeUpdate() > 0;
        }
    }

    public int countStudents(boolean activeOnly) throws SQLException {
        String sql = activeOnly
                ? "SELECT COUNT(*) FROM users WHERE role = 'STUDENT' AND account_status = 'ACTIVE'"
                : "SELECT COUNT(*) FROM users WHERE role = 'STUDENT'";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }

    private User mapUser(ResultSet rs) throws SQLException {
        User u = new User();
        u.setUserId(rs.getInt("user_id"));
        u.setFullName(rs.getString("full_name"));
        u.setEmail(rs.getString("email"));
        u.setStudentId(rs.getString("student_id"));
        u.setDepartment(rs.getString("department"));
        u.setYearOfStudy(rs.getString("year_of_study"));
        u.setPasswordHash(rs.getString("password_hash"));
        u.setRole(rs.getString("role"));
        u.setAccountStatus(rs.getString("account_status"));
        u.setCreatedAt(rs.getTimestamp("created_at"));
        return u;
    }
}
