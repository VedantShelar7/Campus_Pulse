package com.campuspulse.model;

import java.sql.Timestamp;

/**
 * Represents a student's vote record and associated poll summary for history views.
 */
public class Vote {
    private int voteId;
    private int pollId;
    private int optionId;
    private int userId;
    private Timestamp votedAt;

    // Joined display fields for My Voting History and Admin Student History
    private String pollTitle;
    private String category;
    private String optionText;
    private String pollStatus;
    private String effectiveStatus;
    private boolean allowLiveResults;
    private Timestamp endDate;

    public int getVoteId() {
        return voteId;
    }

    public void setVoteId(int voteId) {
        this.voteId = voteId;
    }

    public int getPollId() {
        return pollId;
    }

    public void setPollId(int pollId) {
        this.pollId = pollId;
    }

    public int getOptionId() {
        return optionId;
    }

    public void setOptionId(int optionId) {
        this.optionId = optionId;
    }

    public int getUserId() {
        return userId;
    }

    public void setUserId(int userId) {
        this.userId = userId;
    }

    public Timestamp getVotedAt() {
        return votedAt;
    }

    public void setVotedAt(Timestamp votedAt) {
        this.votedAt = votedAt;
    }

    public String getPollTitle() {
        return pollTitle;
    }

    public void setPollTitle(String pollTitle) {
        this.pollTitle = pollTitle;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getOptionText() {
        return optionText;
    }

    public void setOptionText(String optionText) {
        this.optionText = optionText;
    }

    public String getPollStatus() {
        return pollStatus;
    }

    public void setPollStatus(String pollStatus) {
        this.pollStatus = pollStatus;
    }

    public String getEffectiveStatus() {
        return effectiveStatus;
    }

    public void setEffectiveStatus(String effectiveStatus) {
        this.effectiveStatus = effectiveStatus;
    }

    public boolean isAllowLiveResults() {
        return allowLiveResults;
    }

    public void setAllowLiveResults(boolean allowLiveResults) {
        this.allowLiveResults = allowLiveResults;
    }

    public Timestamp getEndDate() {
        return endDate;
    }

    public void setEndDate(Timestamp endDate) {
        this.endDate = endDate;
    }
}
