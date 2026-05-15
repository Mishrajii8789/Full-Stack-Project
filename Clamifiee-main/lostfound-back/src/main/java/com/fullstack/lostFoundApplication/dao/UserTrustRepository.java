package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.UserTrust;
import com.fullstack.lostFoundApplication.bean.TrustTier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Spring Data JPA repository for UserTrust entities.
 * Provides methods for managing user trust scores and related data.
 */
@Repository
public interface UserTrustRepository extends JpaRepository<UserTrust, String> {

    /**
     * Finds users by their trust tier.
     * 
     * @param trustTier The trust tier to filter by
     * @return List of users with the specified trust tier
     */
    List<UserTrust> findByTrustTier(TrustTier trustTier);

    /**
     * Finds users with trust scores within a specific range.
     * 
     * @param minScore The minimum trust score (inclusive)
     * @param maxScore The maximum trust score (inclusive)
     * @return List of users within the score range
     */
    @Query("SELECT ut FROM UserTrust ut WHERE ut.trustScore BETWEEN :minScore AND :maxScore")
    List<UserTrust> findByTrustScoreRange(@Param("minScore") int minScore, @Param("maxScore") int maxScore);

    /**
     * Finds users who have been inactive for a specified number of days or more.
     * 
     * @param cutoffDate The date before which users are considered inactive
     * @return List of inactive users
     */
    @Query("SELECT ut FROM UserTrust ut WHERE ut.lastActiveDate < :cutoffDate")
    List<UserTrust> findInactiveUsers(@Param("cutoffDate") LocalDate cutoffDate);

    /**
     * Finds users with verified profiles.
     * 
     * @return List of users with verified profiles
     */
    List<UserTrust> findByProfileVerifiedTrue();

    /**
     * Finds users with activity streaks of a minimum number of days.
     * 
     * @param minStreakDays The minimum number of streak days
     * @return List of users with qualifying activity streaks
     */
    @Query("SELECT ut FROM UserTrust ut WHERE ut.activityStreakDays >= :minStreakDays")
    List<UserTrust> findUsersWithMinimumStreak(@Param("minStreakDays") int minStreakDays);

    /**
     * Finds the top users by trust score for leaderboard purposes.
     * 
     * @param limit The maximum number of users to return
     * @return List of top users ordered by trust score descending
     */
    @Query("SELECT ut FROM UserTrust ut ORDER BY ut.trustScore DESC LIMIT :limit")
    List<UserTrust> findTopUsersByScore(@Param("limit") int limit);

    /**
     * Gets the average trust score across all users.
     * 
     * @return The average trust score
     */
    @Query("SELECT AVG(ut.trustScore) FROM UserTrust ut")
    Double getAverageTrustScore();

    /**
     * Counts users by trust tier for statistics.
     * 
     * @param trustTier The trust tier to count
     * @return The number of users in the specified tier
     */
    long countByTrustTier(TrustTier trustTier);

    /**
     * Finds users who might qualify for streak bonuses (30+ day streaks).
     * 
     * @return List of users with 30+ day activity streaks
     */
    @Query("SELECT ut FROM UserTrust ut WHERE ut.activityStreakDays >= 30")
    List<UserTrust> findUsersEligibleForStreakBonus();

    /**
     * Finds or creates a UserTrust record for a username.
     * This is a convenience method that should be implemented in the service layer.
     * 
     * @param username The username to find or create
     * @return The UserTrust record
     */
    default UserTrust findOrCreate(String username) {
        return findById(username).orElse(new UserTrust(username));
    }
}