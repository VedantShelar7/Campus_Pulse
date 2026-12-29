package com.campuspulse.service;

import com.campuspulse.dao.PollDAO;
import com.campuspulse.dao.VoteDAO;
import com.campuspulse.model.Poll;
import com.campuspulse.model.Vote;

import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Business logic for vote submission and student voting history.
 */
public class VoteService {

    private final VoteDAO voteDAO = new VoteDAO();
    private final PollDAO pollDAO = new PollDAO();

    public Map<String, Object> submitVote(int pollId, int optionId, int userId) throws SQLException {
        if (pollId <= 0 || optionId <= 0) {
            throw new ServiceException(400, "Valid pollId and optionId are required.");
        }
        try {
            Vote vote = voteDAO.castVote(pollId, optionId, userId);
            Poll updatedPoll = pollDAO.findPollById(pollId, userId);
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("vote", vote);
            payload.put("poll", updatedPoll);
            return payload;
        } catch (VoteDAO.DuplicateVoteException e) {
            throw new ServiceException(409, e.getMessage());
        } catch (VoteDAO.InvalidVoteException e) {
            throw new ServiceException(400, e.getMessage());
        }
    }

    public List<Vote> getVotingHistory(int userId) throws SQLException {
        return voteDAO.findVotingHistoryByUser(userId);
    }
}
