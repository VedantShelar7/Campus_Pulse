package com.campuspulse.model;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

/**
 * Represents a campus poll with options and user participation state.
 */
public class Poll {
    private int pollId;
    private String title;
    private String description;
    private String category;
    private int createdBy;
    private String creatorName;
    private Timestamp startDate;
    private Timestamp endDate;
    private String status;
    private String effectiveStatus;
    private boolean allowLiveResults;
    private boolean allowVoteChange;
    private Timestamp createdAt;
    private int totalVotes;
    private boolean hasVoted;
    private Integer userVotedOptionId;
    private List<PollOption> options = new ArrayList<>();

    public int getPollId() {
        return pollId;
    }

    public void setPollId(int pollId) {
        this.pollId = pollId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public int getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(int createdBy) {
        this.createdBy = createdBy;
    }

    public String getCreatorName() {
        return creatorName;
    }

    public void setCreatorName(String creatorName) {
        this.creatorName = creatorName;
    }

    public Timestamp getStartDate() {
        return startDate;
    }

    public void setStartDate(Timestamp startDate) {
        this.startDate = startDate;
    }

    public Timestamp getEndDate() {
        return endDate;
    }

    public void setEndDate(Timestamp endDate) {
        this.endDate = endDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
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

    public boolean isAllowVoteChange() {
        return allowVoteChange;
    }

    public void setAllowVoteChange(boolean allowVoteChange) {
        this.allowVoteChange = allowVoteChange;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Timestamp createdAt) {
        this.createdAt = createdAt;
    }

    public int getTotalVotes() {
        return totalVotes;
    }

    public void setTotalVotes(int totalVotes) {
        this.totalVotes = totalVotes;
    }

    public boolean isHasVoted() {
        return hasVoted;
    }

    public void setHasVoted(boolean hasVoted) {
        this.hasVoted = hasVoted;
    }

    public Integer getUserVotedOptionId() {
        return userVotedOptionId;
    }

    public void setUserVotedOptionId(Integer userVotedOptionId) {
        this.userVotedOptionId = userVotedOptionId;
    }

    public List<PollOption> getOptions() {
        return options;
    }

    public void setOptions(List<PollOption> options) {
        this.options = options != null ? options : new ArrayList<>();
    }
}
