package com.campuspulse.controller;

import com.campuspulse.model.Vote;
import com.campuspulse.service.VoteService;
import com.campuspulse.util.JsonUtil;
import com.google.gson.JsonObject;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Handles casting votes and retrieving a student's voting history under /api/votes/*.
 */
public class VoteServlet extends BaseApiServlet {

    private final VoteService voteService = new VoteService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if ("/history".equals(path) || path.isEmpty() || "/".equals(path)) {
                int userId = getCurrentUserId(req);
                List<Vote> history = voteService.getVotingHistory(userId);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, null, history);
                return;
            }
            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Vote endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try {
            if (path.isEmpty() || "/".equals(path)) {
                int userId = getCurrentUserId(req);
                JsonObject body = JsonUtil.readJsonObject(req);
                Integer pollId = JsonUtil.getInt(body, "pollId");
                Integer optionId = JsonUtil.getInt(body, "optionId");
                if (pollId == null || optionId == null) {
                    JsonUtil.sendError(resp, HttpServletResponse.SC_BAD_REQUEST,
                            "Both pollId and optionId are required.");
                    return;
                }
                Map<String, Object> result = voteService.submitVote(pollId, optionId, userId);
                JsonUtil.sendSuccess(resp, HttpServletResponse.SC_CREATED,
                        "Your vote has been recorded!", result);
                return;
            }
            JsonUtil.sendError(resp, HttpServletResponse.SC_NOT_FOUND, "Vote endpoint not found");
        } catch (Exception e) {
            handleException(resp, e);
        }
    }
}
