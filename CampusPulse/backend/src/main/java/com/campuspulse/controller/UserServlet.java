package com.campuspulse.controller;

import com.campuspulse.model.User;
import com.campuspulse.service.AuthService;
import com.campuspulse.service.PollService;
import com.campuspulse.util.JsonUtil;
import com.google.gson.JsonObject;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Handles authenticated user profile and password operations under /api/users/*.
 */
public class UserServlet extends BaseApiServlet {

    private final AuthService authService = new AuthService();
    private final PollService pollService = new PollService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if ("/profile".equals(path) || path.isEmpty() || "/".equals(path)) {
                int userId = getCurrentUserId(req);
                User user = authService.getActiveUserById(userId);
                Map<String, Object> dashboard = pollService.getStudentDashboard(userId);
                Map<String, Object> data = new LinkedHashMap<>();
                data.put("user", user);
                data.put("stats", dashboard.get("stats"));
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, data);
                return;
            }
            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "User endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            int userId = getCurrentUserId(req);
            JsonObject body = JsonUtil.readJsonObject(req);

            if ("/profile".equals(path)) {
                User updated = authService.updateProfile(
                        userId,
                        JsonUtil.getString(body, "fullName"),
                        JsonUtil.getString(body, "studentId"),
                        JsonUtil.getString(body, "department"),
                        JsonUtil.getString(body, "yearOfStudy")
                );
                Map<String, Object> data = new LinkedHashMap<>();
                data.put("user", updated);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, "Profile updated successfully.", data);
                return;
            }

            if ("/password".equals(path)) {
                authService.changePassword(
                        userId,
                        JsonUtil.getString(body, "currentPassword"),
                        JsonUtil.getString(body, "newPassword"),
                        JsonUtil.getString(body, "confirmPassword")
                );
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, "Password changed successfully.", null);
                return;
            }

            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "User endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }
}
