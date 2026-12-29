package com.campuspulse.controller;

import com.campuspulse.model.Poll;
import com.campuspulse.service.PollService;
import com.campuspulse.util.JsonUtil;
import com.campuspulse.util.ValidationUtil;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Handles student poll browsing, dashboard aggregation, and poll results under /api/polls/*.
 */
public class PollServlet extends BaseApiServlet {

    private final PollService pollService = new PollService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if ("/public".equals(path)) {
                Map<String, Object> overview = pollService.getPublicOverview();
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, overview);
                return;
            }

            int userId = getCurrentUserId(req);
            boolean admin = isAdmin(req);

            if (path.isEmpty() || "/".equals(path)) {
                String search = req.getParameter("search");
                String category = req.getParameter("category");
                String status = req.getParameter("status");
                String participatedParam = req.getParameter("participated");
                Boolean participatedOnly = null;
                if ("true".equalsIgnoreCase(participatedParam)) {
                    participatedOnly = Boolean.TRUE;
                } else if ("false".equalsIgnoreCase(participatedParam)) {
                    participatedOnly = Boolean.FALSE;
                }
                String sort = req.getParameter("sort");
                List<Poll> polls = pollService.listPollsForStudent(userId, search, category, status, participatedOnly, sort);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, polls);
                return;
            }

            if ("/dashboard".equals(path)) {
                Map<String, Object> dashboard = pollService.getStudentDashboard(userId);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, dashboard);
                return;
            }

            // Match /{id} or /{id}/results
            String trimmed = path.startsWith("/") ? path.substring(1) : path;
            String[] parts = trimmed.split("/");
            Integer pollId = ValidationUtil.parsePositiveInt(parts[0]);
            if (pollId == null) {
                JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Poll endpoint not found");
                return;
            }

            if (parts.length == 1) {
                Poll poll = pollService.getPollDetail(pollId, userId, admin);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, poll);
                return;
            }

            if (parts.length == 2 && "results".equals(parts[1])) {
                Map<String, Object> results = pollService.getPollResults(pollId, userId, admin);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, results);
                return;
            }

            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Poll endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }
}
