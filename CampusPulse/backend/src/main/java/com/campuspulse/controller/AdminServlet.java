package com.campuspulse.controller;

import com.campuspulse.dao.PollDAO;
import com.campuspulse.model.Poll;
import com.campuspulse.model.User;
import com.campuspulse.model.Vote;
import com.campuspulse.service.AdminService;
import com.campuspulse.util.JsonUtil;
import com.campuspulse.util.ValidationUtil;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Handles all administrator endpoints under /api/admin/*.
 */
public class AdminServlet extends BaseApiServlet {

    private final AdminService adminService = new AdminService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if ("/dashboard".equals(path)) {
                Map<String, Object> dashboard = adminService.getAdminDashboard();
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, dashboard);
                return;
            }

            if ("/analytics".equals(path)) {
                Map<String, Object> analytics = adminService.getFullAnalytics();
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, analytics);
                return;
            }

            if ("/polls".equals(path)) {
                String search = req.getParameter("search");
                String category = req.getParameter("category");
                String status = req.getParameter("status");
                List<Poll> polls = adminService.listAllPolls(search, category, status);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, polls);
                return;
            }

            if ("/students".equals(path)) {
                String search = req.getParameter("search");
                String department = req.getParameter("department");
                String status = req.getParameter("status");
                List<User> students = adminService.listStudents(search, department, status);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, students);
                return;
            }

            // /students/{id}/history
            if (path.startsWith("/students/")) {
                String[] parts = path.substring("/students/".length()).split("/");
                if (parts.length == 2 && "history".equals(parts[1])) {
                    Integer studentId = ValidationUtil.parsePositiveInt(parts[0]);
                    if (studentId == null) {
                        JsonUtil.sendError(resp, HttpServletResponse.SC_BAD_REQUEST, "Invalid student ID.");
                        return;
                    }
                    List<Vote> history = adminService.getStudentHistory(studentId);
                    JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, history);
                    return;
                }
            }

            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Admin endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if ("/polls".equals(path)) {
                int adminId = getCurrentUserId(req);
                JsonObject body = JsonUtil.readJsonObject(req);

                List<String> options = new ArrayList<>();
                if (body.has("options") && body.get("options").isJsonArray()) {
                    JsonArray arr = body.getAsJsonArray("options");
                    for (JsonElement el : arr) {
                        if (el.isJsonPrimitive()) {
                            options.add(el.getAsString());
                        } else if (el.isJsonObject()) {
                            options.add(JsonUtil.getString(el.getAsJsonObject(), "optionText"));
                        }
                    }
                }

                Boolean allowLive = JsonUtil.getBoolean(body, "allowLiveResults");
                Boolean allowChange = JsonUtil.getBoolean(body, "allowVoteChange");

                Poll created = adminService.createPoll(
                        adminId,
                        JsonUtil.getString(body, "title"),
                        JsonUtil.getString(body, "description"),
                        JsonUtil.getString(body, "category"),
                        JsonUtil.getString(body, "startDate"),
                        JsonUtil.getString(body, "endDate"),
                        allowLive == null || allowLive,
                        allowChange != null && allowChange,
                        JsonUtil.getString(body, "status"),
                        options
                );
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_CREATED,
                        "Poll published successfully.", created);
                return;
            }
            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Admin endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if (path.startsWith("/polls/")) {
                Integer pollId = ValidationUtil.parsePositiveInt(path.substring("/polls/".length()));
                if (pollId == null) {
                    JsonUtil.sendError(resp, HttpServletResponse.SC_BAD_REQUEST, "Invalid poll ID.");
                    return;
                }
                JsonObject body = JsonUtil.readJsonObject(req);
                List<PollDAO.OptionUpdateInput> options = new ArrayList<>();
                if (body.has("options") && body.get("options").isJsonArray()) {
                    for (JsonElement el : body.getAsJsonArray("options")) {
                        if (el.isJsonObject()) {
                            JsonObject obj = el.getAsJsonObject();
                            options.add(new PollDAO.OptionUpdateInput(
                                    JsonUtil.getInt(obj, "optionId"),
                                    JsonUtil.getString(obj, "optionText")
                            ));
                        } else if (el.isJsonPrimitive()) {
                            options.add(new PollDAO.OptionUpdateInput(null, el.getAsString()));
                        }
                    }
                }

                Boolean allowLive = JsonUtil.getBoolean(body, "allowLiveResults");
                Boolean allowChange = JsonUtil.getBoolean(body, "allowVoteChange");

                Poll updated = adminService.updatePoll(
                        pollId,
                        JsonUtil.getString(body, "title"),
                        JsonUtil.getString(body, "description"),
                        JsonUtil.getString(body, "category"),
                        JsonUtil.getString(body, "startDate"),
                        JsonUtil.getString(body, "endDate"),
                        JsonUtil.getString(body, "status"),
                        allowLive == null || allowLive,
                        allowChange != null && allowChange,
                        options
                );
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK,
                        "Poll updated successfully.", updated);
                return;
            }
            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Admin endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }

    @Override
    protected void doPatch(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if (path.startsWith("/polls/")) {
                String[] parts = path.substring("/polls/".length()).split("/");
                if (parts.length == 2 && "status".equals(parts[1])) {
                    Integer pollId = ValidationUtil.parsePositiveInt(parts[0]);
                    if (pollId == null) {
                        JsonUtil.sendError(resp, HttpServletResponse.SC_BAD_REQUEST, "Invalid poll ID.");
                        return;
                    }
                    JsonObject body = JsonUtil.readJsonObject(req);
                    Poll updated = adminService.updatePollStatus(pollId, JsonUtil.getString(body, "status"));
                    JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK,
                            "Poll status updated.", updated);
                    return;
                }
            }

            if (path.startsWith("/students/")) {
                String[] parts = path.substring("/students/".length()).split("/");
                if (parts.length == 2 && "status".equals(parts[1])) {
                    Integer studentId = ValidationUtil.parsePositiveInt(parts[0]);
                    if (studentId == null) {
                        JsonUtil.sendError(resp, HttpServletResponse.SC_BAD_REQUEST, "Invalid student ID.");
                        return;
                    }
                    JsonObject body = JsonUtil.readJsonObject(req);
                    User updated = adminService.updateStudentStatus(studentId, JsonUtil.getString(body, "accountStatus"));
                    JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK,
                            "Student account status updated.", updated);
                    return;
                }
            }

            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Admin endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if (path.startsWith("/polls/")) {
                Integer pollId = ValidationUtil.parsePositiveInt(path.substring("/polls/".length()));
                if (pollId == null) {
                    JsonUtil.sendError(resp, HttpServletResponse.SC_BAD_REQUEST, "Invalid poll ID.");
                    return;
                }
                adminService.deletePoll(pollId);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK,
                        "Poll deleted successfully.", null);
                return;
            }
            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Admin endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }
}
