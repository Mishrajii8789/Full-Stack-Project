package com.fullstack.lostFoundApplication.service;

import com.fullstack.lostFoundApplication.bean.UserTrust;
import com.fullstack.lostFoundApplication.dao.UserTrustRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Scheduled task component that handles nightly trust score decay for inactive users.
 * Runs daily at 2:00 AM to apply 5% score decay to users inactive for 60+ days.
 */
@Component
public class TrustDecayScheduler {

    private static final Logger logger = LoggerFactory.getLogger(TrustDecayScheduler.class);

    @Autowired
    private TrustScoreService trustScoreService;

    @Autowired
    private UserTrustRepository userTrustRepository;

    /**
     * Scheduled method that runs nightly to apply inactivity decay.
     * Runs every day at 2:00 AM (cron: 0 0 2 * * *).
     * 
     * This method:
     * 1. Finds all users inactive for 60+ days
     * 2. Applies 5% score decay to each inactive user
     * 3. Logs the results for monitoring
     */
    @Scheduled(cron = "0 0 2 * * *") // Daily at 2:00 AM
    public void applyInactivityDecay() {
        logger.info("Starting nightly trust score decay process at {}", LocalDateTime.now());
        
        try {
            // Find users inactive for 60+ days
            LocalDate cutoffDate = LocalDate.now().minusDays(60);
            List<UserTrust> inactiveUsers = userTrustRepository.findInactiveUsers(cutoffDate);
            
            logger.info("Found {} inactive users (60+ days) for decay processing", inactiveUsers.size());
            
            int processedCount = 0;
            int totalDecayApplied = 0;
            
            for (UserTrust userTrust : inactiveUsers) {
                try {
                    // Apply decay only if user has a positive score
                    if (userTrust.getTrustScore() > 0) {
                        int decayAmount = trustScoreService.applyInactivityDecay(userTrust.getUsername());
                        
                        if (decayAmount < 0) { // Decay was applied
                            processedCount++;
                            totalDecayApplied += Math.abs(decayAmount);
                            
                            logger.debug("Applied decay of {} points to user: {} (new score: {})", 
                                       Math.abs(decayAmount), userTrust.getUsername(), 
                                       userTrust.getTrustScore() + decayAmount);
                        }
                    }
                } catch (Exception e) {
                    logger.error("Error applying decay to user {}: {}", 
                               userTrust.getUsername(), e.getMessage(), e);
                }
            }
            
            logger.info("Completed nightly decay process. Processed {} users, total decay applied: {} points", 
                       processedCount, totalDecayApplied);
            
        } catch (Exception e) {
            logger.error("Error during nightly trust score decay process: {}", e.getMessage(), e);
        }
    }

    /**
     * Scheduled method that runs weekly to check for users eligible for streak bonuses.
     * Runs every Sunday at 3:00 AM (cron: 0 0 3 * * SUN).
     * 
     * This method checks for users with 30+ day activity streaks and awards bonuses.
     */
    @Scheduled(cron = "0 0 3 * * SUN") // Weekly on Sunday at 3:00 AM
    public void checkStreakBonuses() {
        logger.info("Starting weekly streak bonus check at {}", LocalDateTime.now());
        
        try {
            List<UserTrust> eligibleUsers = userTrustRepository.findUsersEligibleForStreakBonus();
            logger.info("Found {} users potentially eligible for streak bonuses", eligibleUsers.size());
            
            int bonusesAwarded = 0;
            
            for (UserTrust userTrust : eligibleUsers) {
                try {
                    boolean bonusAwarded = trustScoreService.checkAndAwardStreakBonus(userTrust.getUsername());
                    if (bonusAwarded) {
                        bonusesAwarded++;
                        logger.debug("Awarded streak bonus to user: {} (streak: {} days)", 
                                   userTrust.getUsername(), userTrust.getActivityStreakDays());
                    }
                } catch (Exception e) {
                    logger.error("Error checking streak bonus for user {}: {}", 
                               userTrust.getUsername(), e.getMessage(), e);
                }
            }
            
            logger.info("Completed weekly streak bonus check. Awarded {} bonuses", bonusesAwarded);
            
        } catch (Exception e) {
            logger.error("Error during weekly streak bonus check: {}", e.getMessage(), e);
        }
    }

    /**
     * Scheduled method for daily trust score maintenance tasks.
     * Runs every day at 1:00 AM (cron: 0 0 1 * * *).
     * 
     * This method performs general maintenance:
     * 1. Recalculates scores for users with recent unprocessed events
     * 2. Updates user statistics
     * 3. Cleans up old processed events (optional)
     */
    @Scheduled(cron = "0 0 1 * * *") // Daily at 1:00 AM
    public void performDailyMaintenance() {
        logger.info("Starting daily trust score maintenance at {}", LocalDateTime.now());
        
        try {
            // Get all users and ensure their scores are up to date
            List<UserTrust> allUsers = userTrustRepository.findAll();
            logger.info("Performing maintenance for {} users", allUsers.size());
            
            int updatedCount = 0;
            
            for (UserTrust userTrust : allUsers) {
                try {
                    // Recalculate score to ensure consistency
                    UserTrust updated = trustScoreService.recalculateScore(userTrust.getUsername());
                    
                    // Check if score changed (indicating there were unprocessed events)
                    if (updated.getTrustScore() != userTrust.getTrustScore()) {
                        updatedCount++;
                        logger.debug("Updated score for user {}: {} -> {}", 
                                   userTrust.getUsername(), userTrust.getTrustScore(), updated.getTrustScore());
                    }
                    
                } catch (Exception e) {
                    logger.error("Error during maintenance for user {}: {}", 
                               userTrust.getUsername(), e.getMessage(), e);
                }
            }
            
            logger.info("Completed daily maintenance. Updated {} user scores", updatedCount);
            
        } catch (Exception e) {
            logger.error("Error during daily trust score maintenance: {}", e.getMessage(), e);
        }
    }

    /**
     * Manual trigger for decay process (for testing or emergency use).
     * This method can be called via admin interface if needed.
     * 
     * @return Summary of the decay process results
     */
    public String triggerManualDecay() {
        logger.warn("Manual trust score decay triggered");
        
        try {
            applyInactivityDecay();
            return "Manual decay process completed successfully. Check logs for details.";
        } catch (Exception e) {
            logger.error("Error during manual decay trigger: {}", e.getMessage(), e);
            return "Manual decay process failed: " + e.getMessage();
        }
    }

    /**
     * Gets the next scheduled run times for monitoring purposes.
     * 
     * @return Information about next scheduled runs
     */
    public String getScheduleInfo() {
        return "Trust Score Scheduler Status:\n" +
               "- Daily Maintenance: Every day at 1:00 AM\n" +
               "- Inactivity Decay: Every day at 2:00 AM\n" +
               "- Streak Bonuses: Every Sunday at 3:00 AM\n" +
               "- Current Time: " + LocalDateTime.now();
    }
}