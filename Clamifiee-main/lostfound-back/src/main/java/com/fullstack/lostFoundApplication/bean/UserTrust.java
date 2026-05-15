package com.fullstack.lostFoundApplication.bean;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * JPA entity representing a user's current trust score and related data.
 * This table stores the calculated trust information for quick access.
 */
@Entity
@Table(name = "user_trust")
public class UserTrust {

    @Id
    private String username;

    @Column(name = "trust_score", nullable = false)
    private int trustScore = 500; // Starting score

    @Enumerated(EnumType.STRING)
    @Column(name = "trust_tier", nullable = false)
    private TrustTier trustTier = TrustTier.NEW_MEMBER;

    @Column(name = "activity_streak_days")
    private int activityStreakDays = 0;

    @Column(name = "last_active_date")
    private LocalDate lastActiveDate;

    @Column(name = "last_score_calculation")
    private LocalDateTime lastScoreCalculation;

    @Column(name = "total_items_returned")
    private int totalItemsReturned = 0;

    @Column(name = "total_items_found")
    private int totalItemsFound = 0;

    @Column(name = "active_claims_count")
    private int activeClaimsCount = 0;

    @Column(name = "profile_verified")
    private boolean profileVerified = false;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    // Constructors
    public UserTrust() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.lastActiveDate = LocalDate.now();
    }

    public UserTrust(String username) {
        this();
        this.username = username;
    }

    /**
     * Updates the trust score and recalculates the tier.
     * Score is clamped between 0 and 1000.
     * 
     * @param newScore The new trust score
     */
    public void updateScore(int newScore) {
        this.trustScore = Math.max(0, Math.min(1000, newScore));
        this.trustTier = TrustTier.getTierByScore(this.trustScore);
        this.lastScoreCalculation = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Updates the user's last active date and potentially their activity streak.
     * 
     * @param activeDate The date of activity
     */
    public void updateActivity(LocalDate activeDate) {
        if (this.lastActiveDate != null) {
            long daysBetween = java.time.temporal.ChronoUnit.DAYS.between(this.lastActiveDate, activeDate);
            
            if (daysBetween == 1) {
                // Consecutive day - increment streak
                this.activityStreakDays++;
            } else if (daysBetween > 1) {
                // Gap in activity - reset streak
                this.activityStreakDays = 1;
            }
            // If daysBetween == 0, same day activity - no change to streak
        } else {
            this.activityStreakDays = 1;
        }
        
        this.lastActiveDate = activeDate;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Checks if the user qualifies for the 30-day activity streak bonus.
     * 
     * @return true if user has 30+ consecutive days of activity
     */
    public boolean qualifiesForStreakBonus() {
        return this.activityStreakDays >= 30;
    }

    /**
     * Calculates the number of days since last activity.
     * 
     * @return days since last activity, or 0 if never active
     */
    public long getDaysSinceLastActivity() {
        if (this.lastActiveDate == null) {
            return 0;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(this.lastActiveDate, LocalDate.now());
    }

    /**
     * Checks if the user is considered inactive (60+ days).
     * 
     * @return true if user has been inactive for 60+ days
     */
    public boolean isInactive() {
        return getDaysSinceLastActivity() >= 60;
    }

    /**
     * Calculates the 5% decay amount for inactive users.
     * 
     * @return the amount to subtract from score (negative value)
     */
    public int calculateInactivityDecay() {
        return -(int) Math.ceil(this.trustScore * 0.05);
    }

    /**
     * Increments the count of active claims.
     */
    public void incrementActiveClaims() {
        this.activeClaimsCount++;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Decrements the count of active claims.
     */
    public void decrementActiveClaims() {
        this.activeClaimsCount = Math.max(0, this.activeClaimsCount - 1);
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Checks if the user can make a new claim based on their tier privileges.
     * 
     * @return true if user can make another claim
     */
    public boolean canMakeNewClaim() {
        return this.trustTier.canMakeClaim(this.activeClaimsCount);
    }

    // Getters and Setters
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public int getTrustScore() { return trustScore; }
    public void setTrustScore(int trustScore) { this.trustScore = trustScore; }

    public TrustTier getTrustTier() { return trustTier; }
    public void setTrustTier(TrustTier trustTier) { this.trustTier = trustTier; }

    public int getActivityStreakDays() { return activityStreakDays; }
    public void setActivityStreakDays(int activityStreakDays) { this.activityStreakDays = activityStreakDays; }

    public LocalDate getLastActiveDate() { return lastActiveDate; }
    public void setLastActiveDate(LocalDate lastActiveDate) { this.lastActiveDate = lastActiveDate; }

    public LocalDateTime getLastScoreCalculation() { return lastScoreCalculation; }
    public void setLastScoreCalculation(LocalDateTime lastScoreCalculation) { this.lastScoreCalculation = lastScoreCalculation; }

    public int getTotalItemsReturned() { return totalItemsReturned; }
    public void setTotalItemsReturned(int totalItemsReturned) { this.totalItemsReturned = totalItemsReturned; }

    public int getTotalItemsFound() { return totalItemsFound; }
    public void setTotalItemsFound(int totalItemsFound) { this.totalItemsFound = totalItemsFound; }

    public int getActiveClaimsCount() { return activeClaimsCount; }
    public void setActiveClaimsCount(int activeClaimsCount) { this.activeClaimsCount = activeClaimsCount; }

    public boolean isProfileVerified() { return profileVerified; }
    public void setProfileVerified(boolean profileVerified) { this.profileVerified = profileVerified; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}