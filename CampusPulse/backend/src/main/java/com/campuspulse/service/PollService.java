package com.campuspulse.service;

import com.campuspulse.dao.PollDAO;
import com.campuspulse.dao.UserDAO;
import com.campuspulse.dao.VoteDAO;
import com.campuspulse.model.Poll;
import com.campuspulse.model.Vote;

import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Business logic for student poll browsing, dashboard aggregation, and results visibility.
 */
public class PollService {

    private final PollDAO pollDAO = new PollDAO();
    private final VoteDAO voteDAO = new VoteDAO();
    private final UserDAO userDAO = new UserDAO();

    public List<Poll> listPollsForStudent(int userId, String search, String category,
                                          String status, Boolean participatedOnly, String sort) throws SQLException {
        return pollDAO.findPolls(userId, search, category, status, participatedOnly, sort, false);
    }

    public Poll getPollDetail(int pollId, Integer userId, boolean isAdmin) throws SQLException {
        Poll poll = pollDAO.findPollById(pollId, userId);
        if (poll == null || (!isAdmin && "INACTIVE".equalsIgnoreCase(poll.getEffectiveStatus()))) {
            throw new ServiceException(404, "Poll not found.");
        }
        return poll;
    }

    public Map<String, Object> getPollResults(int pollId, Integer userId, boolean isAdmin) throws SQLException {
        Poll poll = getPollDetail(pollId, userId, isAdmin);

        // Enforce live-results visibility rule for non-admin users while poll is still open
        boolean pollIsOpen = "ACTIVE".equalsIgnoreCase(poll.getEffectiveStatus())
                || "UPCOMING".equalsIgnoreCase(poll.getEffectiveStatus());
        if (!isAdmin && !poll.isAllowLiveResults() && pollIsOpen) {
            throw new ServiceException(403,
                    "Live results are hidden by the administrator until this poll closes.");
        }

        int activeStudents = userDAO.countStudents(true);
        return voteDAO.getPollResults(poll, activeStudents);
    }

    public Map<String, Object> getStudentDashboard(int userId) throws SQLException {
        List<Poll> allVisiblePolls = pollDAO.findPolls(userId, null, null, null, null, "newest", false);

        int totalAvailable = 0;
        int activePollsCount = 0;
        int participatedCount = 0;
        List<Poll> activePolls = new ArrayList<>();

        for (Poll p : allVisiblePolls) {
            if (!"UPCOMING".equalsIgnoreCase(p.getEffectiveStatus())) {
                totalAvailable++;
            }
            if ("ACTIVE".equalsIgnoreCase(p.getEffectiveStatus())) {
                activePollsCount++;
                activePolls.add(p);
            }
            if (p.isHasVoted()) {
                participatedCount++;
            }
        }

        double participationPct = totalAvailable > 0
                ? Math.round((participatedCount * 1000.0) / totalAvailable) / 10.0
                : 0.0;

        List<Poll> featuredPolls = activePolls.subList(0, Math.min(4, activePolls.size()));
        List<Poll> recentPolls = allVisiblePolls.subList(0, Math.min(4, allVisiblePolls.size()));

        List<Poll> trendingSorted = new ArrayList<>(allVisiblePolls);
        trendingSorted.sort(Comparator.comparingInt(Poll::getTotalVotes).reversed());
        List<Poll> trendingPolls = trendingSorted.subList(0, Math.min(4, trendingSorted.size()));

        List<Vote> allHistory = voteDAO.findVotingHistoryByUser(userId);
        List<Vote> recentActivity = allHistory.subList(0, Math.min(5, allHistory.size()));

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalAvailablePolls", totalAvailable);
        stats.put("pollsParticipated", participatedCount);
        stats.put("activePolls", activePollsCount);
        stats.put("participationPercentage", participationPct);

        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("stats", stats);
        dashboard.put("featuredPolls", featuredPolls);
        dashboard.put("recentPolls", recentPolls);
        dashboard.put("trendingPolls", trendingPolls);
        dashboard.put("recentActivity", recentActivity);
        return dashboard;
    }

    public Map<String, Object> getPublicOverview() throws SQLException {
        Map<String, Object> overview = new LinkedHashMap<>();
        overview.put("summary", pollDAO.getPublicSummary());
        List<Poll> active = pollDAO.findPolls(null, null, null, "ACTIVE", null, "popular", false);
        overview.put("samplePolls", active.subList(0, Math.min(3, active.size())));
        return overview;
    }
}
