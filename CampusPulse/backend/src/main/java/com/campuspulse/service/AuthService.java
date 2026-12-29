package com.campuspulse.service;

import com.campuspulse.dao.UserDAO;
import com.campuspulse.model.User;
import com.campuspulse.util.PasswordUtil;
import com.campuspulse.util.ValidationUtil;

import java.sql.SQLException;

/**
 * Business logic for authentication, student registration, and profile/password updates.
 */
public class AuthService {

    private final UserDAO userDAO = new UserDAO();

    public User registerStudent(String fullName, String email, String studentId,
                                String department, String yearOfStudy,
                                String password, String confirmPassword) throws SQLException {
        if (ValidationUtil.isBlank(fullName) || fullName.length() < 2 || fullName.length() > 120) {
            throw new ServiceException(400, "Full name must be between 2 and 120 characters.");
        }
        if (!ValidationUtil.isValidEmail(email)) {
            throw new ServiceException(400, "Please enter a valid college email address.");
        }
        if (ValidationUtil.isBlank(studentId) || studentId.length() > 40) {
            throw new ServiceException(400, "Student ID is required (max 40 characters).");
        }
        if (ValidationUtil.isBlank(department) || department.length() > 100) {
            throw new ServiceException(400, "Department is required.");
        }
        if (ValidationUtil.isBlank(yearOfStudy) || yearOfStudy.length() > 40) {
            throw new ServiceException(400, "Year of study is required.");
        }
        if (password == null || password.length() < 8) {
            throw new ServiceException(400, "Password must be at least 8 characters long.");
        }
        if (!password.equals(confirmPassword)) {
            throw new ServiceException(400, "Passwords do not match.");
        }

        if (userDAO.emailExists(email)) {
            throw new ServiceException(409, "An account with this email address already exists.");
        }
        if (userDAO.studentIdExists(studentId, null)) {
            throw new ServiceException(409, "This Student ID is already registered.");
        }

        User newUser = new User();
        newUser.setFullName(fullName.trim());
        newUser.setEmail(email.trim().toLowerCase());
        newUser.setStudentId(studentId.trim().toUpperCase());
        newUser.setDepartment(department.trim());
        newUser.setYearOfStudy(yearOfStudy.trim());
        newUser.setPasswordHash(PasswordUtil.hashPassword(password));
        return userDAO.createStudent(newUser);
    }

    public User login(String email, String password) throws SQLException {
        if (!ValidationUtil.isValidEmail(email) || ValidationUtil.isBlank(password)) {
            throw new ServiceException(400, "Email and password are required.");
        }
        User user = userDAO.findByEmail(email);
        if (user == null || !PasswordUtil.verifyPassword(password, user.getPasswordHash())) {
            throw new ServiceException(401, "Invalid email address or password.");
        }
        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            throw new ServiceException(403, "Your account is deactivated. Please contact the campus administrator.");
        }
        return user;
    }

    public User getActiveUserById(int userId) throws SQLException {
        User user = userDAO.findById(userId);
        if (user == null) {
            throw new ServiceException(404, "User account not found.");
        }
        return user;
    }

    public User updateProfile(int userId, String fullName, String studentId,
                              String department, String yearOfStudy) throws SQLException {
        if (ValidationUtil.isBlank(fullName) || fullName.length() < 2 || fullName.length() > 120) {
            throw new ServiceException(400, "Full name must be between 2 and 120 characters.");
        }
        if (ValidationUtil.isBlank(department) || department.length() > 100) {
            throw new ServiceException(400, "Department is required.");
        }
        if (ValidationUtil.isBlank(yearOfStudy) || yearOfStudy.length() > 40) {
            throw new ServiceException(400, "Year of study is required.");
        }
        User existing = userDAO.findById(userId);
        if (existing == null) {
            throw new ServiceException(404, "User not found.");
        }

        String normalizedStudentId = ValidationUtil.isBlank(studentId)
                ? existing.getStudentId()
                : studentId.trim().toUpperCase();
        if (!ValidationUtil.isBlank(normalizedStudentId) && userDAO.studentIdExists(normalizedStudentId, userId)) {
            throw new ServiceException(409, "This Student ID is already assigned to another account.");
        }

        userDAO.updateProfile(userId, fullName.trim(), normalizedStudentId, department.trim(), yearOfStudy.trim());
        return userDAO.findById(userId);
    }

    public void changePassword(int userId, String currentPassword, String newPassword, String confirmPassword)
            throws SQLException {
        if (ValidationUtil.isBlank(currentPassword) || ValidationUtil.isBlank(newPassword)) {
            throw new ServiceException(400, "Current and new passwords are required.");
        }
        if (newPassword.length() < 8) {
            throw new ServiceException(400, "New password must be at least 8 characters long.");
        }
        if (!newPassword.equals(confirmPassword)) {
            throw new ServiceException(400, "New passwords do not match.");
        }
        User user = userDAO.findById(userId);
        if (user == null) {
            throw new ServiceException(404, "User not found.");
        }
        if (!PasswordUtil.verifyPassword(currentPassword, user.getPasswordHash())) {
            throw new ServiceException(400, "Current password is incorrect.");
        }
        userDAO.updatePasswordHash(userId, PasswordUtil.hashPassword(newPassword));
    }

    public boolean checkEmailRegistered(String email) throws SQLException {
        if (!ValidationUtil.isValidEmail(email)) {
            throw new ServiceException(400, "Please enter a valid email address.");
        }
        return userDAO.emailExists(email);
    }
}
