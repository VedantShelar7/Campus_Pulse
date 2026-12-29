package com.campuspulse.model;

/**
 * Represents a selectable option belonging to a Poll.
 */
public class PollOption {
    private int optionId;
    private int pollId;
    private String optionText;
    private int voteCount;
    private double percentage;

    public PollOption() {
    }

    public PollOption(int optionId, int pollId, String optionText) {
        this.optionId = optionId;
        this.pollId = pollId;
        this.optionText = optionText;
    }

    public int getOptionId() {
        return optionId;
    }

    public void setOptionId(int optionId) {
        this.optionId = optionId;
    }

    public int getPollId() {
        return pollId;
    }

    public void setPollId(int pollId) {
        this.pollId = pollId;
    }

    public String getOptionText() {
        return optionText;
    }

    public void setOptionText(String optionText) {
        this.optionText = optionText;
    }

    public int getVoteCount() {
        return voteCount;
    }

    public void setVoteCount(int voteCount) {
        this.voteCount = voteCount;
    }

    public double getPercentage() {
        return percentage;
    }

    public void setPercentage(double percentage) {
        this.percentage = percentage;
    }
}
