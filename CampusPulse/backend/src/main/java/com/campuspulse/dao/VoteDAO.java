package com.campuspulse.dao;

import com.campuspulse.model.Poll;
import com.campuspulse.model.PollOption;
import com.campuspulse.model.Vote;
import com.campuspulse.util.DatabaseConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.SQLIntegrityConstraintViolationException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Data Access Object for votes, transactional vote casting, and real-time analytics.
 */
public class VoteDAO {

    public static class DuplicateVoteException extends RuntimeException {
        public DuplicateVoteException(String message) {
            super(message);
        }
    }

    public static class InvalidVoteException extends RuntimeException {
        public InvalidVoteException(String message) {
            super(message);
        }
    }

    /**
     * Casts or updates (if allow_vote_change is true) a student's vote inside a JDBC transaction.
     */
    public Vote castVote(int pollId, int optionId, int userId) throws SQLException {
        Connection conn = null;
        try {
            conn = DatabaseConnection.getConnection();
            conn.setAutoCommit(false);

            // 1. Lock poll row and validate active window
            String pollSql = "SELECT status, start_date, end_date, allow_vote_change " +
                             "FROM polls WHERE poll_id = ? FOR UPDATE";
            String status;
            Timestamp startDate;
            Timestamp endDate;
            boolean allowVoteChange;

            try (PreparedStatement ps = conn.prepareStatement(pollSql)) {
                ps.setInt(1, pollId);
                try (ResultSet rs = ps.executeQuery()) {
                    if (!rs.next()) {
                        throw new InvalidVoteException("Poll not found");
                    }
                    status = rs.getString("status");
                    startDate = rs.getTimestamp("start_date");
                    endDate = rs.getTimestamp("end_date");
                    allowVoteChange = rs.getBoolean("allow_vote_change");
                }
            }

            String effective = PollDAO.computeEffectiveStatus(status, startDate, endDate);
            if (!"ACTIVE".equals(effective)) {
                throw new InvalidVoteException("Voting is closed or not yet open for this poll (" + effective + ")");
            }

            // 2. Verify option belongs to this poll
            String optSql = "SELECT option_text FROM poll_options WHERE option_id = ? AND poll_id = ?";
            String optionText;
            try (PreparedStatement ps = conn.prepareStatement(optSql)) {
                ps.setInt(1, optionId);
                ps.setInt(2, pollId);
                try (ResultSet rs = ps.executeQuery()) {
                    if (!rs.next()) {
                        throw new InvalidVoteException("Selected option does not belong to this poll");
                    }
                    optionText = rs.getString("option_text");
                }
            }

            // 3. Check existing vote for (poll_id, user_id)
            String checkVoteSql = "SELECT vote_id, option_id FROM votes WHERE poll_id = ? AND user_id = ? FOR UPDATE";
            Integer existingVoteId = null;
            try (PreparedStatement ps = conn.prepareStatement(checkVoteSql)) {
                ps.setInt(1, pollId);
                ps.setInt(2, userId);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        existingVoteId = rs.getInt("vote_id");
                    }
                }
            }

            int finalVoteId;
            if (existingVoteId != null) {
                if (!allowVoteChange) {
                    throw new DuplicateVoteException("You have already voted in this poll. Duplicate votes are not permitted.");
                }
                String updateVoteSql = "UPDATE votes SET option_id = ?, voted_at = CURRENT_TIMESTAMP WHERE vote_id = ?";
                try (PreparedStatement ps = conn.prepareStatement(updateVoteSql)) {
                    ps.setInt(1, optionId);
                    ps.setInt(2, existingVoteId);
                    ps.executeUpdate();
                }
                finalVoteId = existingVoteId;
            } else {
                String insertVoteSql = "INSERT INTO votes (poll_id, option_id, user_id) VALUES (?, ?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(insertVoteSql, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setInt(1, pollId);
                    ps.setInt(2, optionId);
                    ps.setInt(3, userId);
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        if (!keys.next()) {
                            throw new SQLException("Failed to persist vote");
                        }
                        finalVoteId = keys.getInt(1);
                    }
                } catch (SQLIntegrityConstraintViolationException dupEx) {
                    throw new DuplicateVoteException("You have already voted in this poll.");
                }
            }

            conn.commit();

            Vote vote = new Vote();
            vote.setVoteId(finalVoteId);
            vote.setPollId(pollId);
            vote.setOptionId(optionId);
            vote.setUserId(userId);
            vote.setOptionText(optionText);
            vote.setVotedAt(new Timestamp(System.currentTimeMillis()));
            return vote;
        } catch (SQLException | RuntimeException e) {
            DatabaseConnection.rollbackQuietly(conn);
            throw e;
        } finally {
            if (conn != null) {
                try {
                    conn.setAutoCommit(true);
                    conn.close();
                } catch (SQLException ignored) {
                    // Ignore close error
                }
            }
        }
    }

    public List<Vote> findVotingHistoryByUser(int userId) throws SQLException {
        String sql = "SELECT v.vote_id, v.poll_id, v.option_id, v.user_id, v.voted_at, " +
                     "p.title AS poll_title, p.category, p.status AS poll_status, " +
                     "p.start_date, p.end_date, p.allow_live_results, po.option_text " +
                     "FROM votes v " +
                     "JOIN polls p ON v.poll_id = p.poll_id " +
                     "JOIN poll_options po ON v.option_id = po.option_id " +
                     "WHERE v.user_id = ? " +
                     "ORDER BY v.voted_at DESC";
        List<Vote> history = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Vote v = new Vote();
                    v.setVoteId(rs.getInt("vote_id"));
                    v.setPollId(rs.getInt("poll_id"));
                    v.setOptionId(rs.getInt("option_id"));
                    v.setUserId(rs.getInt("user_id"));
                    v.setVotedAt(rs.getTimestamp("voted_at"));
                    v.setPollTitle(rs.getString("poll_title"));
                    v.setCategory(rs.getString("category"));
                    v.setOptionText(rs.getString("option_text"));
                    String rawStatus = rs.getString("poll_status");
                    Timestamp startDate = rs.getTimestamp("start_date");
                    Timestamp endDate = rs.getTimestamp("end_date");
                    v.setPollStatus(rawStatus);
                    v.setEffectiveStatus(PollDAO.computeEffectiveStatus(rawStatus, startDate, endDate));
                    v.setAllowLiveResults(rs.getBoolean("allow_live_results"));
                    v.setEndDate(endDate);
                    history.add(v);
                }
            }
        }
        return history;
    }

    public Map<String, Object> getPollResults(Poll poll, int activeStudentCount) throws SQLException {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("poll", poll);

        int totalVotes = poll.getTotalVotes();
        PollOption winningOption = null;
        List<PollOption> tiedWinners = new ArrayList<>();
        int maxVotes = -1;

        for (PollOption opt : poll.getOptions()) {
            if (opt.getVoteCount() > maxVotes) {
                maxVotes = opt.getVoteCount();
                winningOption = opt;
                tiedWinners.clear();
                tiedWinners.add(opt);
            } else if (opt.getVoteCount() == maxVotes && maxVotes > 0) {
                tiedWinners.add(opt);
            }
        }

        double participationRate = activeStudentCount > 0
                ? Math.round((totalVotes * 1000.0) / activeStudentCount) / 10.0
                : 0.0;

        result.put("totalVotes", totalVotes);
        result.put("totalEligibleStudents", activeStudentCount);
        result.put("participationRate", participationRate);
        result.put("winningOption", maxVotes > 0 ? winningOption : null);
        result.put("isTie", tiedWinners.size() > 1);
        result.put("tiedWinners", tiedWinners);

        // Department-wise breakdown for this poll
        String deptSql = "SELECT u.department, COUNT(v.vote_id) AS votes " +
                         "FROM votes v " +
                         "JOIN users u ON v.user_id = u.user_id " +
                         "WHERE v.poll_id = ? " +
                         "GROUP BY u.department " +
                         "ORDER BY votes DESC";
        List<Map<String, Object>> deptBreakdown = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(deptSql)) {
            ps.setInt(1, poll.getPollId());
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("department", rs.getString("department"));
                    row.put("votes", rs.getInt("votes"));
                    deptBreakdown.add(row);
                }
            }
        }
        result.put("departmentBreakdown", deptBreakdown);
        return result;
    }

    public Map<String, Object> getAdminAnalytics() throws SQLException {
        Map<String, Object> analytics = new LinkedHashMap<>();

        try (Connection conn = DatabaseConnection.getConnection()) {
            // 1. Summary KPIs
            String summarySql =
                    "SELECT " +
                    "(SELECT COUNT(*) FROM users WHERE role = 'STUDENT') AS total_students, " +
                    "(SELECT COUNT(*) FROM users WHERE role = 'STUDENT' AND account_status = 'ACTIVE') AS active_students, " +
                    "(SELECT COUNT(*) FROM polls) AS total_polls, " +
                    "(SELECT COUNT(*) FROM polls WHERE status = 'ACTIVE' AND start_date <= NOW() AND end_date > NOW()) AS active_polls, " +
                    "(SELECT COUNT(*) FROM polls WHERE status = 'CLOSED' OR (status = 'ACTIVE' AND end_date <= NOW())) AS completed_polls, " +
                    "(SELECT COUNT(*) FROM votes) AS total_votes, " +
                    "(SELECT COUNT(DISTINCT user_id) FROM votes) AS participating_students";

            Map<String, Object> summary = new LinkedHashMap<>();
            try (PreparedStatement ps = conn.prepareStatement(summarySql);
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    int totalStudents = rs.getInt("total_students");
                    int participatingStudents = rs.getInt("participating_students");
                    double engagementRate = totalStudents > 0
                            ? Math.round((participatingStudents * 1000.0) / totalStudents) / 10.0
                            : 0.0;
                    summary.put("totalStudents", totalStudents);
                    summary.put("activeStudents", rs.getInt("active_students"));
                    summary.put("totalPolls", rs.getInt("total_polls"));
                    summary.put("activePolls", rs.getInt("active_polls"));
                    summary.put("completedPolls", rs.getInt("completed_polls"));
                    summary.put("totalVotes", rs.getInt("total_votes"));
                    summary.put("participatingStudents", participatingStudents);
                    summary.put("engagementRate", engagementRate);
                }
            }
            analytics.put("summary", summary);

            // 2. Department-wise participation
            String deptSql =
                    "SELECT u.department, " +
                    "COUNT(DISTINCT u.user_id) AS student_count, " +
                    "COUNT(DISTINCT v.user_id) AS participating_students, " +
                    "COUNT(v.vote_id) AS total_votes " +
                    "FROM users u " +
                    "LEFT JOIN votes v ON u.user_id = v.user_id " +
                    "WHERE u.role = 'STUDENT' " +
                    "GROUP BY u.department " +
                    "ORDER BY total_votes DESC, student_count DESC";
            List<Map<String, Object>> deptList = new ArrayList<>();
            try (PreparedStatement ps = conn.prepareStatement(deptSql);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    int students = rs.getInt("student_count");
                    int participating = rs.getInt("participating_students");
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("department", rs.getString("department"));
                    row.put("studentCount", students);
                    row.put("participatingStudents", participating);
                    row.put("totalVotes", rs.getInt("total_votes"));
                    row.put("participationRate", students > 0 ? Math.round((participating * 1000.0) / students) / 10.0 : 0.0);
                    deptList.add(row);
                }
            }
            analytics.put("departmentParticipation", deptList);

            // 3. Most popular polls
            String popularSql =
                    "SELECT p.poll_id, p.title, p.category, p.status, p.start_date, p.end_date, " +
                    "COUNT(v.vote_id) AS vote_count " +
                    "FROM polls p " +
                    "LEFT JOIN votes v ON p.poll_id = v.poll_id " +
                    "GROUP BY p.poll_id, p.title, p.category, p.status, p.start_date, p.end_date " +
                    "ORDER BY vote_count DESC, p.created_at DESC " +
                    "LIMIT 8";
            List<Map<String, Object>> popularPolls = new ArrayList<>();
            try (PreparedStatement ps = conn.prepareStatement(popularSql);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("pollId", rs.getInt("poll_id"));
                    row.put("title", rs.getString("title"));
                    row.put("category", rs.getString("category"));
                    row.put("effectiveStatus", PollDAO.computeEffectiveStatus(
                            rs.getString("status"),
                            rs.getTimestamp("start_date"),
                            rs.getTimestamp("end_date")));
                    row.put("votes", rs.getInt("vote_count"));
                    popularPolls.add(row);
                }
            }
            analytics.put("popularPolls", popularPolls);

            // 4. Daily voting trends (last 14 days with activity)
            String trendSql =
                    "SELECT DATE(voted_at) AS vote_date, COUNT(*) AS votes " +
                    "FROM votes " +
                    "WHERE voted_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY) " +
                    "GROUP BY DATE(voted_at) " +
                    "ORDER BY vote_date ASC";
            List<Map<String, Object>> trends = new ArrayList<>();
            try (PreparedStatement ps = conn.prepareStatement(trendSql);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("date", rs.getDate("vote_date").toString());
                    row.put("votes", rs.getInt("votes"));
                    trends.add(row);
                }
            }
            analytics.put("votingTrends", trends);

            // 5. Category distribution
            String catSql =
                    "SELECT p.category, COUNT(DISTINCT p.poll_id) AS poll_count, COUNT(v.vote_id) AS vote_count " +
                    "FROM polls p " +
                    "LEFT JOIN votes v ON p.poll_id = v.poll_id " +
                    "GROUP BY p.category " +
                    "ORDER BY vote_count DESC";
            List<Map<String, Object>> categories = new ArrayList<>();
            try (PreparedStatement ps = conn.prepareStatement(catSql);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("category", rs.getString("category"));
                    row.put("pollCount", rs.getInt("poll_count"));
                    row.put("voteCount", rs.getInt("vote_count"));
                    categories.add(row);
                }
            }
            analytics.put("categoryDistribution", categories);
        }

        return analytics;
    }
}
