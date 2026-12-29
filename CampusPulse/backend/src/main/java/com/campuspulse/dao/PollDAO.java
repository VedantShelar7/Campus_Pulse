package com.campuspulse.dao;

import com.campuspulse.model.Poll;
import com.campuspulse.model.PollOption;
import com.campuspulse.util.DatabaseConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Data Access Object for polls and poll_options tables.
 */
public class PollDAO {

    public static class OptionUpdateInput {
        private final Integer optionId;
        private final String optionText;

        public OptionUpdateInput(Integer optionId, String optionText) {
            this.optionId = optionId;
            this.optionText = optionText;
        }

        public Integer getOptionId() {
            return optionId;
        }

        public String getOptionText() {
            return optionText;
        }
    }

    public static String computeEffectiveStatus(String rawStatus, Timestamp startDate, Timestamp endDate) {
        if ("INACTIVE".equalsIgnoreCase(rawStatus)) {
            return "INACTIVE";
        }
        if ("CLOSED".equalsIgnoreCase(rawStatus)) {
            return "CLOSED";
        }
        Timestamp now = new Timestamp(System.currentTimeMillis());
        if (endDate != null && !endDate.after(now)) {
            return "CLOSED";
        }
        if (startDate != null && startDate.after(now)) {
            return "UPCOMING";
        }
        return "ACTIVE";
    }

    public List<Poll> findPolls(Integer userId, String search, String category,
                                String statusFilter, Boolean participatedOnly,
                                String sort, boolean includeInactive) throws SQLException {
        StringBuilder sql = new StringBuilder(
                "SELECT p.poll_id, p.title, p.description, p.category, p.created_by, " +
                "u.full_name AS creator_name, p.start_date, p.end_date, p.status, " +
                "p.allow_live_results, p.allow_vote_change, p.created_at, " +
                "COUNT(v.vote_id) AS total_votes " +
                "FROM polls p " +
                "JOIN users u ON p.created_by = u.user_id " +
                "LEFT JOIN votes v ON p.poll_id = v.poll_id " +
                "WHERE 1=1 ");
        List<Object> params = new ArrayList<>();

        if (!includeInactive) {
            sql.append("AND p.status <> 'INACTIVE' ");
        }
        if (search != null && !search.trim().isEmpty()) {
            sql.append("AND (LOWER(p.title) LIKE ? OR LOWER(p.description) LIKE ?) ");
            String like = "%" + search.trim().toLowerCase() + "%";
            params.add(like);
            params.add(like);
        }
        if (category != null && !category.trim().isEmpty() && !"ALL".equalsIgnoreCase(category.trim())) {
            sql.append("AND p.category = ? ");
            params.add(category.trim());
        }

        sql.append("GROUP BY p.poll_id, p.title, p.description, p.category, p.created_by, " +
                   "u.full_name, p.start_date, p.end_date, p.status, " +
                   "p.allow_live_results, p.allow_vote_change, p.created_at ");

        if ("popular".equalsIgnoreCase(sort)) {
            sql.append("ORDER BY total_votes DESC, p.created_at DESC");
        } else if ("closing_soon".equalsIgnoreCase(sort)) {
            sql.append("ORDER BY p.end_date ASC, p.created_at DESC");
        } else {
            sql.append("ORDER BY p.created_at DESC");
        }

        Map<Integer, Poll> pollMap = new LinkedHashMap<>();
        try (Connection conn = DatabaseConnection.getConnection()) {
            try (PreparedStatement ps = conn.prepareStatement(sql.toString())) {
                for (int i = 0; i < params.size(); i++) {
                    ps.setObject(i + 1, params.get(i));
                }
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Poll p = mapPoll(rs);
                        pollMap.put(p.getPollId(), p);
                    }
                }
            }

            if (!pollMap.isEmpty()) {
                attachOptions(conn, pollMap);
                if (userId != null) {
                    attachUserVotes(conn, pollMap, userId);
                }
            }
        }

        List<Poll> result = new ArrayList<>();
        for (Poll p : pollMap.values()) {
            if (statusFilter != null && !statusFilter.trim().isEmpty() && !"ALL".equalsIgnoreCase(statusFilter.trim())) {
                if (!statusFilter.trim().equalsIgnoreCase(p.getEffectiveStatus())) {
                    continue;
                }
            }
            if (participatedOnly != null) {
                if (participatedOnly && !p.isHasVoted()) {
                    continue;
                }
                if (!participatedOnly && p.isHasVoted()) {
                    continue;
                }
            }
            result.add(p);
        }
        return result;
    }

    public Poll findPollById(int pollId, Integer userId) throws SQLException {
        String sql = "SELECT p.poll_id, p.title, p.description, p.category, p.created_by, " +
                     "u.full_name AS creator_name, p.start_date, p.end_date, p.status, " +
                     "p.allow_live_results, p.allow_vote_change, p.created_at, " +
                     "COUNT(v.vote_id) AS total_votes " +
                     "FROM polls p " +
                     "JOIN users u ON p.created_by = u.user_id " +
                     "LEFT JOIN votes v ON p.poll_id = v.poll_id " +
                     "WHERE p.poll_id = ? " +
                     "GROUP BY p.poll_id, p.title, p.description, p.category, p.created_by, " +
                     "u.full_name, p.start_date, p.end_date, p.status, " +
                     "p.allow_live_results, p.allow_vote_change, p.created_at";

        try (Connection conn = DatabaseConnection.getConnection()) {
            Poll poll = null;
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setInt(1, pollId);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        poll = mapPoll(rs);
                    }
                }
            }
            if (poll == null) {
                return null;
            }
            Map<Integer, Poll> singleMap = new LinkedHashMap<>();
            singleMap.put(poll.getPollId(), poll);
            attachOptions(conn, singleMap);
            if (userId != null) {
                attachUserVotes(conn, singleMap, userId);
            }
            return poll;
        }
    }

    public Poll createPoll(Poll poll, List<String> optionTexts) throws SQLException {
        String insertPollSql = "INSERT INTO polls (title, description, category, created_by, start_date, " +
                               "end_date, status, allow_live_results, allow_vote_change) " +
                               "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        String insertOptionSql = "INSERT INTO poll_options (poll_id, option_text) VALUES (?, ?)";

        Connection conn = null;
        try {
            conn = DatabaseConnection.getConnection();
            conn.setAutoCommit(false);

            int newPollId;
            try (PreparedStatement ps = conn.prepareStatement(insertPollSql, Statement.RETURN_GENERATED_KEYS)) {
                ps.setString(1, poll.getTitle());
                ps.setString(2, poll.getDescription());
                ps.setString(3, poll.getCategory());
                ps.setInt(4, poll.getCreatedBy());
                ps.setTimestamp(5, poll.getStartDate());
                ps.setTimestamp(6, poll.getEndDate());
                ps.setString(7, poll.getStatus());
                ps.setBoolean(8, poll.isAllowLiveResults());
                ps.setBoolean(9, poll.isAllowVoteChange());
                ps.executeUpdate();
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    if (!keys.next()) {
                        throw new SQLException("Failed to create poll");
                    }
                    newPollId = keys.getInt(1);
                }
            }

            try (PreparedStatement psOpt = conn.prepareStatement(insertOptionSql)) {
                for (String optText : optionTexts) {
                    psOpt.setInt(1, newPollId);
                    psOpt.setString(2, optText);
                    psOpt.addBatch();
                }
                psOpt.executeBatch();
            }

            conn.commit();
            return findPollById(newPollId, poll.getCreatedBy());
        } catch (SQLException e) {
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

    public Poll updatePoll(int pollId, String title, String description, String category,
                           Timestamp startDate, Timestamp endDate, String status,
                           boolean allowLiveResults, boolean allowVoteChange,
                           List<OptionUpdateInput> options) throws SQLException {
        String updatePollSql = "UPDATE polls SET title = ?, description = ?, category = ?, " +
                               "start_date = ?, end_date = ?, status = ?, allow_live_results = ?, " +
                               "allow_vote_change = ? WHERE poll_id = ?";

        Connection conn = null;
        try {
            conn = DatabaseConnection.getConnection();
            conn.setAutoCommit(false);

            try (PreparedStatement ps = conn.prepareStatement(updatePollSql)) {
                ps.setString(1, title);
                ps.setString(2, description);
                ps.setString(3, category);
                ps.setTimestamp(4, startDate);
                ps.setTimestamp(5, endDate);
                ps.setString(6, status);
                ps.setBoolean(7, allowLiveResults);
                ps.setBoolean(8, allowVoteChange);
                ps.setInt(9, pollId);
                if (ps.executeUpdate() == 0) {
                    conn.rollback();
                    return null;
                }
            }

            if (options != null && !options.isEmpty()) {
                // Load existing option IDs and their vote counts
                Map<Integer, Integer> existingOptionVotes = new HashMap<>();
                String fetchExistingSql = "SELECT po.option_id, COUNT(v.vote_id) AS vote_cnt " +
                                          "FROM poll_options po LEFT JOIN votes v ON po.option_id = v.option_id " +
                                          "WHERE po.poll_id = ? GROUP BY po.option_id";
                try (PreparedStatement psFetch = conn.prepareStatement(fetchExistingSql)) {
                    psFetch.setInt(1, pollId);
                    try (ResultSet rs = psFetch.executeQuery()) {
                        while (rs.next()) {
                            existingOptionVotes.put(rs.getInt("option_id"), rs.getInt("vote_cnt"));
                        }
                    }
                }

                Set<Integer> retainedIds = new HashSet<>();
                String updateOptSql = "UPDATE poll_options SET option_text = ? WHERE option_id = ? AND poll_id = ?";
                String insertOptSql = "INSERT INTO poll_options (poll_id, option_text) VALUES (?, ?)";

                try (PreparedStatement psUpd = conn.prepareStatement(updateOptSql);
                     PreparedStatement psIns = conn.prepareStatement(insertOptSql)) {
                    for (OptionUpdateInput opt : options) {
                        if (opt.getOptionId() != null && existingOptionVotes.containsKey(opt.getOptionId())) {
                            retainedIds.add(opt.getOptionId());
                            psUpd.setString(1, opt.getOptionText());
                            psUpd.setInt(2, opt.getOptionId());
                            psUpd.setInt(3, pollId);
                            psUpd.executeUpdate();
                        } else {
                            psIns.setInt(1, pollId);
                            psIns.setString(2, opt.getOptionText());
                            psIns.executeUpdate();
                        }
                    }
                }

                String deleteOptSql = "DELETE FROM poll_options WHERE option_id = ? AND poll_id = ?";
                try (PreparedStatement psDel = conn.prepareStatement(deleteOptSql)) {
                    for (Map.Entry<Integer, Integer> entry : existingOptionVotes.entrySet()) {
                        if (!retainedIds.contains(entry.getKey())) {
                            if (entry.getValue() > 0) {
                                throw new IllegalStateException(
                                        "Cannot remove an option that already has votes cast on it");
                            }
                            psDel.setInt(1, entry.getKey());
                            psDel.setInt(2, pollId);
                            psDel.executeUpdate();
                        }
                    }
                }
            }

            conn.commit();
            return findPollById(pollId, null);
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

    public boolean updatePollStatus(int pollId, String status) throws SQLException {
        String sql = "UPDATE polls SET status = ? WHERE poll_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, pollId);
            return ps.executeUpdate() > 0;
        }
    }

    public boolean deletePoll(int pollId) throws SQLException {
        String sql = "DELETE FROM polls WHERE poll_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, pollId);
            return ps.executeUpdate() > 0;
        }
    }

    public Map<String, Object> getPublicSummary() throws SQLException {
        Map<String, Object> summary = new LinkedHashMap<>();
        String sql = "SELECT " +
                     "(SELECT COUNT(*) FROM polls WHERE status <> 'INACTIVE') AS total_polls, " +
                     "(SELECT COUNT(*) FROM polls WHERE status = 'ACTIVE' AND start_date <= NOW() AND end_date > NOW()) AS active_polls, " +
                     "(SELECT COUNT(*) FROM votes) AS total_votes, " +
                     "(SELECT COUNT(*) FROM users WHERE role = 'STUDENT' AND account_status = 'ACTIVE') AS total_students";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            if (rs.next()) {
                summary.put("totalPolls", rs.getInt("total_polls"));
                summary.put("activePolls", rs.getInt("active_polls"));
                summary.put("totalVotes", rs.getInt("total_votes"));
                summary.put("totalStudents", rs.getInt("total_students"));
            }
        }
        return summary;
    }

    private void attachOptions(Connection conn, Map<Integer, Poll> pollMap) throws SQLException {
        StringBuilder placeholders = new StringBuilder();
        for (int i = 0; i < pollMap.size(); i++) {
            if (i > 0) placeholders.append(",");
            placeholders.append("?");
        }
        String sql = "SELECT po.option_id, po.poll_id, po.option_text, COUNT(v.vote_id) AS vote_count " +
                     "FROM poll_options po " +
                     "LEFT JOIN votes v ON po.option_id = v.option_id " +
                     "WHERE po.poll_id IN (" + placeholders + ") " +
                     "GROUP BY po.option_id, po.poll_id, po.option_text " +
                     "ORDER BY po.option_id ASC";

        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            int idx = 1;
            for (Integer id : pollMap.keySet()) {
                ps.setInt(idx++, id);
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    int pollId = rs.getInt("poll_id");
                    Poll poll = pollMap.get(pollId);
                    if (poll != null) {
                        PollOption opt = new PollOption();
                        opt.setOptionId(rs.getInt("option_id"));
                        opt.setPollId(pollId);
                        opt.setOptionText(rs.getString("option_text"));
                        int count = rs.getInt("vote_count");
                        opt.setVoteCount(count);
                        int total = poll.getTotalVotes();
                        opt.setPercentage(total > 0 ? Math.round((count * 1000.0) / total) / 10.0 : 0.0);
                        poll.getOptions().add(opt);
                    }
                }
            }
        }
    }

    private void attachUserVotes(Connection conn, Map<Integer, Poll> pollMap, int userId) throws SQLException {
        StringBuilder placeholders = new StringBuilder();
        for (int i = 0; i < pollMap.size(); i++) {
            if (i > 0) placeholders.append(",");
            placeholders.append("?");
        }
        String sql = "SELECT poll_id, option_id FROM votes WHERE user_id = ? AND poll_id IN (" + placeholders + ")";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, userId);
            int idx = 2;
            for (Integer id : pollMap.keySet()) {
                ps.setInt(idx++, id);
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Poll poll = pollMap.get(rs.getInt("poll_id"));
                    if (poll != null) {
                        poll.setHasVoted(true);
                        poll.setUserVotedOptionId(rs.getInt("option_id"));
                    }
                }
            }
        }
    }

    private Poll mapPoll(ResultSet rs) throws SQLException {
        Poll p = new Poll();
        p.setPollId(rs.getInt("poll_id"));
        p.setTitle(rs.getString("title"));
        p.setDescription(rs.getString("description"));
        p.setCategory(rs.getString("category"));
        p.setCreatedBy(rs.getInt("created_by"));
        p.setCreatorName(rs.getString("creator_name"));
        Timestamp start = rs.getTimestamp("start_date");
        Timestamp end = rs.getTimestamp("end_date");
        String status = rs.getString("status");
        p.setStartDate(start);
        p.setEndDate(end);
        p.setStatus(status);
        p.setEffectiveStatus(computeEffectiveStatus(status, start, end));
        p.setAllowLiveResults(rs.getBoolean("allow_live_results"));
        p.setAllowVoteChange(rs.getBoolean("allow_vote_change"));
        p.setCreatedAt(rs.getTimestamp("created_at"));
        p.setTotalVotes(rs.getInt("total_votes"));
        return p;
    }
}
