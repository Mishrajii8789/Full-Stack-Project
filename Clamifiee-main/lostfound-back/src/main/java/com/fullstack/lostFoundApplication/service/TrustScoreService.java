package com.fullstack.lostFoundApplication.service;

import com.fullstack.lostFoundApplication.bean.TrustEvent;
import com.fullstack.lostFoundApplication.bean.TrustEvent.TrustEventType;
import com.fullstack.lostFoundApplication.bean.TrustTier;
import com.fullstack.lostFoundApplication.bean.UserTrust;
import com.fullstack.lostFoundApplication.dao.TrustEventRepository;
import com.fullstack.lostFoundApplication.dao.UserTrustRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service class for managing trust scores and related operations.
 * Handles event recording, score calculation, and tier management.
 */
@Service
@Transactional
public class TrustScoreService {

    @Autowired
    private TrustEventRepository trustEventRepository;

    @Autowired
    private UserTrustRepository userTrustRepository;

    /**
     * Records a trust score event for a user.
     * Events with penalties above -20 require admin confirmation before being applied.
     * 
     * @param username The username of the user
     * @param eventType The type of trust event
     * @param description Optional description of the event
     * @param relatedItemId Optional ID of related item
     * @return The created TrustEvent
     */
    public TrustEvent recordEvent(String username, TrustEventType eventType, String description, String relatedItemId) {
        TrustEvent event = new TrustEvent(username, eventType, eventType.getDefaultPoints(), description, relatedItemId);
        
        // Save the event to the append-only log
        event = trustEventRepository.save(event);
        
        // If the event doesn't require admin confirmation, process it immediately
        if (!event.requiresAdminConfirmation()) {
            processEvent(event);
        }
        
        return event;
    }

    /**
     * Records a trust score event with custom points (for special cases like decay).
     * 
     * @param username The username of the user
     * @param eventType The type of trust event
     * @param customPoints Custom point value (overrides default)
     * @param description Description of the event
     * @return The created TrustEvent
     */
    public TrustEvent recordEventWithCustomPoints(String username, TrustEventType eventType, 
                                                 int customPoints, String description) {
        TrustEvent event = new TrustEvent(username, eventType, customPoints, description);
        event = trustEventRepository.save(event);
        
        if (!event.requiresAdminConfirmation()) {
            processEvent(event);
        }
        
        return event;
    }

    /**
     * Confirms a trust event that requires admin approval.
     * Only events with penalties above -20 require confirmation.
     * 
     * @param eventId The ID of the event to confirm
     * @param adminUsername The username of the confirming admin
     * @return true if event was confirmed and processed, false if not found
     */
    public boolean confirmEvent(Long eventId, String adminUsername) {
        Optional<TrustEvent> eventOpt = trustEventRepository.findById(eventId);
        if (eventOpt.isPresent()) {
            TrustEvent event = eventOpt.get();
            event.confirmByAdmin(adminUsername);
            trustEventRepository.save(event);
            processEvent(event);
            return true;
        }
        return false;
    }

    /**
     * Processes a trust event by applying it to the user's trust score.
     * This method recalculates the entire score by replaying all confirmed events.
     * 
     * @param event The event to process
     */
    private void processEvent(TrustEvent event) {
        event.markAsProcessed();
        trustEventRepository.save(event);
        
        // Update user activity
        UserTrust userTrust = getUserTrust(event.getUsername());
        userTrust.updateActivity(LocalDate.now());
        
        // Recalculate the complete score
        recalculateScore(event.getUsername());
    }

    /**
     * Recalculates a user's trust score by replaying all confirmed events.
     * This ensures data consistency and handles any edge cases.
     * 
     * @param username The username to recalculate score for
     * @return The updated UserTrust object
     */
    public UserTrust recalculateScore(String username) {
        UserTrust userTrust = getUserTrust(username);
        
        // Get total points from all confirmed events
        Integer totalPoints = trustEventRepository.sumPointsByUserId(username);
        int newScore = 500 + (totalPoints != null ? totalPoints : 0); // Start at 500 + events
        
        // Update the score (automatically clamps between 0-1000 and updates tier)
        userTrust.updateScore(newScore);
        
        // Update statistics
        updateUserStatistics(userTrust);
        
        return userTrustRepository.save(userTrust);
    }

    /**
     * Updates user statistics based on their trust events.
     * 
     * @param userTrust The UserTrust object to update
     */
    private void updateUserStatistics(UserTrust userTrust) {
        String username = userTrust.getUsername();
        
        // Count items returned
        long itemsReturned = trustEventRepository.countByUsernameAndEventType(username, TrustEventType.ITEM_RETURNED);
        userTrust.setTotalItemsReturned((int) itemsReturned);
        
        // Count items found
        long itemsFound = trustEventRepository.countByUsernameAndEventType(username, TrustEventType.FOUND_ITEM_REPORTED);
        userTrust.setTotalItemsFound((int) itemsFound);
        
        // Check if profile is verified
        boolean isVerified = trustEventRepository.countByUsernameAndEventType(username, TrustEventType.PROFILE_VERIFIED) > 0;
        userTrust.setProfileVerified(isVerified);
    }

    /**
     * Gets the trust tier for a specific user.
     * 
     * @param username The username to get tier for
     * @return The user's current trust tier
     */
    public TrustTier getTierForUser(String username) {
        UserTrust userTrust = getUserTrust(username);
        return userTrust.getTrustTier();
    }

    /**
     * Gets or creates a UserTrust record for a username.
     * 
     * @param username The username to get trust data for
     * @return The UserTrust object
     */
    public UserTrust getUserTrust(String username) {
        return userTrustRepository.findById(username)
                .orElseGet(() -> {
                    UserTrust newUserTrust = new UserTrust(username);
                    return userTrustRepository.save(newUserTrust);
                });
    }

    /**
     * Gets the trust event history for a user.
     * 
     * @param username The username to get history for
     * @return List of trust events ordered by date descending
     */
    public List<TrustEvent> getUserEventHistory(String username) {
        return trustEventRepository.findByUsernameOrderByCreatedAtDesc(username);
    }

    /**
     * Gets all events that require admin confirmation.
     * 
     * @return List of unconfirmed penalty events
     */
    public List<TrustEvent> getEventsRequiringConfirmation() {
        return trustEventRepository.findUnconfirmedPenalties();
    }

    /**
     * Checks if a user can make a new claim based on their trust tier.
     * 
     * @param username The username to check
     * @return true if user can make a new claim
     */
    public boolean canUserMakeClaim(String username) {
        UserTrust userTrust = getUserTrust(username);
        return userTrust.canMakeNewClaim();
    }

    /**
     * Increments the active claims count for a user.
     * 
     * @param username The username to increment claims for
     */
    public void incrementUserActiveClaims(String username) {
        UserTrust userTrust = getUserTrust(username);
        userTrust.incrementActiveClaims();
        userTrustRepository.save(userTrust);
    }

    /**
     * Decrements the active claims count for a user.
     * 
     * @param username The username to decrement claims for
     */
    public void decrementUserActiveClaims(String username) {
        UserTrust userTrust = getUserTrust(username);
        userTrust.decrementActiveClaims();
        userTrustRepository.save(userTrust);
    }

    /**
     * Checks if a user qualifies for an activity streak bonus.
     * 
     * @param username The username to check
     * @return true if user qualifies for streak bonus
     */
    public boolean checkAndAwardStreakBonus(String username) {
        UserTrust userTrust = getUserTrust(username);
        
        if (userTrust.qualifiesForStreakBonus()) {
            // Check if they haven't received a bonus recently
            LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);
            boolean hasRecentBonus = trustEventRepository.hasRecentStreakBonus(username, thirtyDaysAgo);
            
            if (!hasRecentBonus) {
                recordEvent(username, TrustEventType.ACTIVITY_STREAK_BONUS, 
                          "30-day activity streak achieved", null);
                return true;
            }
        }
        return false;
    }

    /**
     * Applies inactivity decay to a user's trust score.
     * This is called by the scheduled task for users inactive 60+ days.
     * 
     * @param username The username to apply decay to
     * @return The decay amount applied (negative value)
     */
    public int applyInactivityDecay(String username) {
        UserTrust userTrust = getUserTrust(username);
        
        if (userTrust.isInactive()) {
            int decayAmount = userTrust.calculateInactivityDecay();
            recordEventWithCustomPoints(username, TrustEventType.INACTIVITY_DECAY, 
                                      decayAmount, "Inactivity decay applied");
            return decayAmount;
        }
        return 0;
    }

    /**
     * Gets trust statistics for admin dashboard.
     * 
     * @return Trust statistics object
     */
    public TrustStatistics getTrustStatistics() {
        TrustStatistics stats = new TrustStatistics();
        
        for (TrustTier tier : TrustTier.values()) {
            long count = userTrustRepository.countByTrustTier(tier);
            stats.addTierCount(tier, count);
        }
        
        stats.setAverageScore(userTrustRepository.getAverageTrustScore());
        stats.setTotalUsers(userTrustRepository.count());
        
        return stats;
    }

    /**
     * Inner class for trust statistics.
     */
    public static class TrustStatistics {
        private java.util.Map<TrustTier, Long> tierCounts = new java.util.HashMap<>();
        private Double averageScore;
        private long totalUsers;

        public void addTierCount(TrustTier tier, long count) {
            tierCounts.put(tier, count);
        }

        // Getters and setters
        public java.util.Map<TrustTier, Long> getTierCounts() { return tierCounts; }
        public Double getAverageScore() { return averageScore; }
        public void setAverageScore(Double averageScore) { this.averageScore = averageScore; }
        public long getTotalUsers() { return totalUsers; }
        public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
    }
}