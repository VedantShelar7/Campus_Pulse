package com.campuspulse.service;

import com.campuspulse.dao.PollDAO;
import com.campuspulse.dao.UserDAO;
import com.campuspulse.dao.VoteDAO;
import com.campuspulse.model.Poll;
import com.campuspulse.model.User;
import com.campuspulse.model.Vote;
import com.campuspulse.util.ValidationUtil;

import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Business logic for Administrator operations: poll lifecycle, student accounts, and analytics.
 */
public class AdminService {

    private final PollDAO pollDAO = new PollDAO();
    private final UserDAO userDAO = new UserDAO();
    private final VoteDAO voteDAO = new VoteDAO();

    public Map<String, Object> getAdminDashboard() throws SQLException {
        Map<String, Object> analytics = voteDAO.getAdminAnalytics();
        List<Poll> allPolls = pollDAO.findPolls(null, null, null, null, null, "newest", true);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("summary", analytics.get("summary"));
        result.put("popularPolls", analytics.get("popularPolls"));
        result.put("departmentParticipation", analytics.get("departmentParticipation"));
        result.put("votingTrends", analytics.get("votingTrends"));
        result.put("recentPolls", allPolls.subList(0, Math.min(5, allPolls.size())));
        return result;
    }

    public List<Poll> listAllPolls(String search, String category, String status) throws SQLException {
        return pollDAO.findPolls(null, search, category, status, null, "newest", true);
    }

    public Poll createPoll(int adminUserId, String title, String description, String category,
                           String startDateStr, String endDateStr, boolean allowLiveResults,
                           boolean allowVoteChange, String status, List<String> rawOptions) throws SQLException {
        validatePollMetadata(title, description, category);
        Timestamp startDate = ValidationUtil.parseDateTime(startDateStr);
        Timestamp endDate = ValidationUtil.parseDateTime(endDateStr);
        if (startDate == null || endDate == null) {
            throw new ServiceException(400, "Valid start date and closing date are required.");
        }
        if (!endDate.after(startDate)) {
            throw new ServiceException(400, "Closing date must be after the start date.");
        }

        List<String> cleanOptions = sanitizeNewOptions(rawOptions);
        String resolvedStatus = normalizeStatus(status, "ACTIVE");

        Poll poll = new Poll();
        poll.setTitle(title.trim());
        poll.setDescription(description.trim());
        poll.setCategory(category.trim());
        poll.setCreatedBy(adminUserId);
        poll.setStartDate(startDate);
        poll.setEndDate(endDate);
        poll.setStatus(resolvedStatus);
        poll.setAllowLiveResults(allowLiveResults);
        poll.setAllowVoteChange(allowVoteChange);

        return pollDAO.createPoll(poll, cleanOptions);
    }

    public Poll updatePoll(int pollId, String title, String description, String category,
                           String startDateStr, String endDateStr, String status,
                           boolean allowLiveResults, boolean allowVoteChange,
                           List<PollDAO.OptionUpdateInput> options) throws SQLException {
        validatePollMetadata(title, description, category);
        Timestamp startDate = ValidationUtil.parseDateTime(startDateStr);
        Timestamp endDate = ValidationUtil.parseDateTime(endDateStr);
        if (startDate == null || endDate == null) {
            throw new ServiceException(400, "Valid start date and closing date are required.");
        }
        if (!endDate.after(startDate)) {
            throw new ServiceException(400, "Closing date must be after the start date.");
        }

        List<PollDAO.OptionUpdateInput> cleanOptions = new ArrayList<>();
        if (options != null) {
            Set<String> seen = new HashSet<>();
            for (PollDAO.OptionUpdateInput opt : options) {
                if (opt.getOptionText() == null || opt.getOptionText().trim().isEmpty()) {
                    continue;
                }
                String text = opt.getOptionText().trim();
                if (!seen.add(text.toLowerCase())) {
                    throw new ServiceException(400, "Duplicate poll options are not allowed: " + text);
                }
                cleanOptions.add(new PollDAO.OptionUpdateInput(opt.getOptionId(), text));
            }
            if (cleanOptions.size() < 2) {
                throw new ServiceException(400, "A poll must have at least 2 voting options.");
            }
        }

        String resolvedStatus = normalizeStatus(status, "ACTIVE");
        try {
            Poll updated = pollDAO.updatePoll(
                    pollId, title.trim(), description.trim(), category.trim(),
                    startDate, endDate, resolvedStatus, allowLiveResults, allowVoteChange,
                    cleanOptions.isEmpty() ? null : cleanOptions);
            if (updated == null) {
                throw new ServiceException(404, "Poll not found.");
            }
            return updated;
        } catch (IllegalStateException e) {
            throw new ServiceException(409, e.getMessage());
        }
    }

    public Poll updatePollStatus(int pollId, String status) throws SQLException {
        String normalized = normalizeStatus(status, null);
        if (normalized == null) {
            throw new ServiceException(400, "Status must be ACTIVE, INACTIVE, or CLOSED.");
        }
        if (!pollDAO.updatePollStatus(pollId, normalized)) {
            throw new ServiceException(404, "Poll not found.");
        }
        return pollDAO.findPollById(pollId, null);
    }

    public void deletePoll(int pollId) throws SQLException {
        if (!pollDAO.deletePoll(pollId)) {
            throw new ServiceException(404, "Poll not found.");
        }
    }

    public List<User> listStudents(String search, String department, String status) throws SQLException {
        return userDAO.findStudents(search, department, status);
    }

    public List<Vote> getStudentHistory(int studentUserId) throws SQLException {
        User student = userDAO.findById(studentUserId);
        if (student == null || !"STUDENT".equalsIgnoreCase(student.getRole())) {
            throw new ServiceException(404, "Student not found.");
        }
        return voteDAO.findVotingHistoryByUser(studentUserId);
    }

    public User updateStudentStatus(int studentUserId, String status) throws SQLException {
        if (!"ACTIVE".equalsIgnoreCase(status) && !"INACTIVE".equalsIgnoreCase(status)) {
            throw new ServiceException(400, "Account status must be ACTIVE or INACTIVE.");
        }
        if (!userDAO.updateAccountStatus(studentUserId, status.toUpperCase())) {
            throw new ServiceException(404, "Student account not found.");
        }
        return userDAO.findById(studentUserId);
    }

    public Map<String, Object> getFullAnalytics() throws SQLException {
        Map<String, Object> analytics = voteDAO.getAdminAnalytics();
        analytics.put("pollWiseResults", pollDAO.findPolls(null, null, null, null, null, "popular", true));
        return analytics;
    }

    private void validatePollMetadata(String title, String description, String category) {
        if (ValidationUtil.isBlank(title) || title.trim().length() < 5 || title.trim().length() > 200) {
            throw new ServiceException(400, "Poll title must be between 5 and 200 characters.");
        }
        if (ValidationUtil.isBlank(description) || description.trim().length() < 10) {
            throw new ServiceException(400, "Poll description must be at least 10 characters.");
        }
        if (!ValidationUtil.isValidCategory(category)) {
            throw new ServiceException(400, "Invalid poll category selected.");
        }
    }

    private List<String> sanitizeNewOptions(List<String> rawOptions) {
        if (rawOptions == null) {
            throw new ServiceException(400, "At least 2 voting options are required.");
        }
        List<String> clean = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        for (String opt : rawOptions) {
            if (!ValidationUtil.isBlank(opt)) {
                String trimmed = opt.trim();
                if (trimmed.length() > 255) {
                    throw new ServiceException(400, "Option text cannot exceed 255 characters.");
                }
                if (!seen.add(trimmed.toLowerCase())) {
                    throw new ServiceException(400, "Duplicate voting option: " + trimmed);
                }
                clean.add(trimmed);
            }
        }
        if (clean.size() < 2) {
            throw new ServiceException(400, "Please provide at least 2 distinct voting options.");
        }
        return clean;
    }

    private String normalizeStatus(String status, String fallback) {
        if (ValidationUtil.isBlank(status)) {
            return fallback;
        }
        String upper = status.trim().toUpperCase();
        if ("ACTIVE".equals(upper) || "INACTIVE".equals(upper) || "CLOSED".equals(upper)) {
            return upper;
        }
        return fallback;
    }
}
