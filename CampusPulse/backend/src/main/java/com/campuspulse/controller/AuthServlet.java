package com.campuspulse.controller;

import com.campuspulse.model.User;
import com.campuspulse.service.AuthService;
import com.campuspulse.util.JsonUtil;
import com.google.gson.JsonObject;

import javax.servlet.http.Cookie;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Handles authentication endpoints: /api/auth/login, /register, /logout, /me, /forgot-password.
 */
public class AuthServlet extends BaseApiServlet {

    private final AuthService authService = new AuthService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if ("/me".equals(path)) {
                HttpSession session = req.getSession(false);
                if (session == null || session.getAttribute("userId") == null) {
                    Map<String, Object> data = new LinkedHashMap<>();
                    data.put("authenticated", false);
                    data.put("user", null);
                    JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, data);
                    return;
                }
                int userId = (Integer) session.getAttribute("userId");
                User user = authService.getActiveUserById(userId);
                if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
                    session.invalidate();
                    Map<String, Object> data = new LinkedHashMap<>();
                    data.put("authenticated", false);
                    data.put("user", null);
                    JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, data);
                    return;
                }
                Map<String, Object> data = new LinkedHashMap<>();
                data.put("authenticated", true);
                data.put("user", user);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, data);
                return;
            }
            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Auth endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if ("/register".equals(path)) {
                JsonObject body = JsonUtil.readJsonObject(req);
                User user = authService.registerStudent(
                        JsonUtil.getString(body, "fullName"),
                        JsonUtil.getString(body, "email"),
                        JsonUtil.getString(body, "studentId"),
                        JsonUtil.getString(body, "department"),
                        JsonUtil.getString(body, "yearOfStudy"),
                        JsonUtil.getString(body, "password"),
                        JsonUtil.getString(body, "confirmPassword")
                );
                establishSession(req, resp, user, false);
                Map<String, Object> data = new LinkedHashMap<>();
                data.put("user", user);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_CREATED,
                        "Registration successful! Welcome to Campus Pulse.", data);
                return;
            }

            if ("/login".equals(path)) {
                JsonObject body = JsonUtil.readJsonObject(req);
                String email = JsonUtil.getString(body, "email");
                String password = JsonUtil.getString(body, "password");
                Boolean rememberMeObj = JsonUtil.getBoolean(body, "rememberMe");
                boolean rememberMe = rememberMeObj != null && rememberMeObj;

                User user = authService.login(email, password);
                establishSession(req, resp, user, rememberMe);

                Map<String, Object> data = new LinkedHashMap<>();
                data.put("user", user);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, "Login successful.", data);
                return;
            }

            if ("/logout".equals(path)) {
                HttpSession session = req.getSession(false);
                if (session != null) {
                    session.invalidate();
                }
                Cookie cookie = new Cookie("JSESSIONID", "");
                cookie.setPath("/");
                cookie.setMaxAge(0);
                cookie.setHttpOnly(true);
                resp.addCookie(cookie);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, "Logged out successfully.", null);
                return;
            }

            if ("/forgot-password".equals(path)) {
                JsonObject body = JsonUtil.readJsonObject(req);
                String email = JsonUtil.getString(body, "email");
                boolean exists = authService.checkEmailRegistered(email);
                Map<String, Object> data = new LinkedHashMap<>();
                data.put("accountFound", exists);
                data.put("instructions",
                        "No external mail server is configured in this local academic environment. " +
                        "Please contact your Campus Pulse Administrator (admin@campuspulse.edu) to reset your account password.");
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK,
                        exists
                                ? "Account verified. Follow the campus administrator reset instructions below."
                                : "If that college email is registered, contact the campus administrator for a reset.",
                        data);
                return;
            }

            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Auth endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }

    private void establishSession(HttpServletRequest req, HttpServletResponse resp, User user, boolean rememberMe) {
        HttpSession existing = req.getSession(false);
        if (existing != null) {
            existing.invalidate();
        }
        HttpSession session = req.getSession(true);
        session.setAttribute("userId", user.getUserId());
        session.setAttribute("role", user.getRole());

        int maxAge = rememberMe ? (7 * 24 * 60 * 60) : (30 * 60);
        session.setMaxInactiveInterval(maxAge);

        Cookie cookie = new Cookie("JSESSIONID", session.getId());
        cookie.setPath("/");
        cookie.setHttpOnly(true);
        if (rememberMe) {
            cookie.setMaxAge(maxAge);
        }
        resp.addCookie(cookie);
    }
}
