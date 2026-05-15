package com.fullstack.lostFoundApplication.dao;

import com.fullstack.lostFoundApplication.bean.TrustEvent;
import com.fullstack.lostFoundApplication.bean.TrustEvent.TrustEventType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Spring Data JPA repository for TrustEvent entities.
 * Provides methods for querying trust events and calculating scores.
 */
@Repository
public interface TrustEventRepository extends JpaRepository<TrustEvent, Long> {

    /**
     * Calculates the total trust score for a user by summing all confirmed events.
     * Only includes events that don't require admin confirmation or have been confirmed.
     * 
     * @param username The username to calculate score for
     * @return The total points awarded to the user
     */
    @Query("SELECT COALESCE(SUM(te.pointsAwarded), 0) FROM TrustEvent te " +
           "WHERE te.username = :username " +
           "AND (te.pointsAwarded > -20 OR te.adminConfirmed = true)")
    Integer sumPointsByUserId(@Param("username") String username);

    /**
     * Finds all trust events for a specific user, ordered by creation date descending.
     * 
     * @param username The username to find events for
     * @return List of trust events for the user
     */
    List<TrustEvent> findByUsernameOrderByCreatedAtDesc(String username);

    /**
     * Finds all trust events for a specific user within a date range.
     * 
     * @param username The username to find events for
     * @param startDate The start date (inclusive)
     * @param endDate The end date (inclusive)
     * @return List of trust events within the date range
     */
    @Query("SELECT te FROM TrustEvent te " +
           "WHERE te.username = :username " +
           "AND te.createdAt BETWEEN :startDate AND :endDate " +
           "ORDER BY te.createdAt DESC")
    List<TrustEvent> findByUsernameAndDateRange(@Param("username") String username,
                                               @Param("startDate") LocalDateTime startDate,
                                               @Param("endDate") LocalDateTime endDate);

    /**
     * Finds all unconfirmed events that require admin confirmation.
     * These are events with penalties above -20 that haven't been confirmed yet.
     * 
     * @return List of events requiring admin confirmation
     */
    @Query("SELECT te FROM TrustEvent te " +
           "WHERE te.pointsAwarded <= -20 " +
           "AND te.adminConfirmed = false " +
           "ORDER BY te.createdAt ASC")
    List<TrustEvent> findUnconfirmedPenalties();

    /**
     * Finds all events of a specific type for a user.
     * 
     * @param username The username to find events for
     * @param eventType The type of event to filter by
     * @return List of events of the specified type
     */
    List<TrustEvent> findByUsernameAndEventType(String username, TrustEventType eventType);

    /**
     * Counts the number of events of a specific type for a user.
     * 
     * @param username The username to count events for
     * @param eventType The type of event to count
     * @return The number of events of the specified type
     */
    long countByUsernameAndEventType(String username, TrustEventType eventType);

    /**
     * Finds events related to a specific item.
     * 
     * @param relatedItemId The ID of the related item
     * @return List of events related to the item
     */
    List<TrustEvent> findByRelatedItemId(String relatedItemId);

    /**
     * Finds all events that have been processed (applied to user scores).
     * 
     * @return List of processed events
     */
    @Query("SELECT te FROM TrustEvent te WHERE te.processedAt IS NOT NULL")
    List<TrustEvent> findProcessedEvents();

    /**
     * Finds all events that haven't been processed yet.
     * 
     * @return List of unprocessed events
     */
    @Query("SELECT te FROM TrustEvent te WHERE te.processedAt IS NULL")
    List<TrustEvent> findUnprocessedEvents();

    /**
     * Finds recent activity events for a user (within last 30 days).
     * Used to determine activity streaks.
     * 
     * @param username The username to check activity for
     * @param thirtyDaysAgo The date 30 days ago
     * @return List of recent activity events
     */
    @Query("SELECT te FROM TrustEvent te " +
           "WHERE te.username = :username " +
           "AND te.createdAt >= :thirtyDaysAgo " +
           "AND te.eventType IN ('ITEM_RETURNED', 'FOUND_ITEM_REPORTED') " +
           "ORDER BY te.createdAt DESC")
    List<TrustEvent> findRecentActivityEvents(@Param("username") String username,
                                            @Param("thirtyDaysAgo") LocalDateTime thirtyDaysAgo);

    /**
     * Checks if a user has already received a streak bonus recently.
     * Prevents duplicate streak bonuses.
     * 
     * @param username The username to check
     * @param thirtyDaysAgo The date 30 days ago
     * @return true if user has received a streak bonus recently
     */
    @Query("SELECT COUNT(te) > 0 FROM TrustEvent te " +
           "WHERE te.username = :username " +
           "AND te.eventType = 'ACTIVITY_STREAK_BONUS' " +
           "AND te.createdAt >= :thirtyDaysAgo")
    boolean hasRecentStreakBonus(@Param("username") String username,
                                @Param("thirtyDaysAgo") LocalDateTime thirtyDaysAgo);
}