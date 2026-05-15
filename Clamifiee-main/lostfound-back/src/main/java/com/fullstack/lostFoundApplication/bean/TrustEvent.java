package com.fullstack.lostFoundApplication.bean;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * JPA entity representing a trust score event in the append-only event log.
 * This table maintains a complete history of all trust score changes.
 */
@Entity
@Table(name = "trust_events")
public class TrustEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String username;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TrustEventType eventType;

    @Column(nullable = false)
    private int pointsAwarded;

    @Column(length = 500)
    private String description;

    @Column(name = "related_item_id")
    private String relatedItemId;

    @Column(name = "admin_confirmed")
    private boolean adminConfirmed = false;

    @Column(name = "confirmed_by")
    private String confirmedBy;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "processed_at")
    private LocalDateTime processedAt;

    // Constructors
    public TrustEvent() {
        this.createdAt = LocalDateTime.now();
    }

    public TrustEvent(String username, TrustEventType eventType, int pointsAwarded, String description) {
        this();
        this.username = username;
        this.eventType = eventType;
        this.pointsAwarded = pointsAwarded;
        this.description = description;
    }

    public TrustEvent(String username, TrustEventType eventType, int pointsAwarded, 
                     String description, String relatedItemId) {
        this(username, eventType, pointsAwarded, description);
        this.relatedItemId = relatedItemId;
    }

    /**
     * Marks this event as processed by the system.
     */
    public void markAsProcessed() {
        this.processedAt = LocalDateTime.now();
    }

    /**
     * Confirms this event by an admin (required for penalties above -20).
     * 
     * @param adminUsername The username of the admin confirming the event
     */
    public void confirmByAdmin(String adminUsername) {
        this.adminConfirmed = true;
        this.confirmedBy = adminUsername;
        this.processedAt = LocalDateTime.now();
    }

    /**
     * Checks if this event requires admin confirmation before being applied.
     * 
     * @return true if admin confirmation is required, false otherwise
     */
    public boolean requiresAdminConfirmation() {
        return pointsAwarded <= -20;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public TrustEventType getEventType() { return eventType; }
    public void setEventType(TrustEventType eventType) { this.eventType = eventType; }

    public int getPointsAwarded() { return pointsAwarded; }
    public void setPointsAwarded(int pointsAwarded) { this.pointsAwarded = pointsAwarded; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getRelatedItemId() { return relatedItemId; }
    public void setRelatedItemId(String relatedItemId) { this.relatedItemId = relatedItemId; }

    public boolean isAdminConfirmed() { return adminConfirmed; }
    public void setAdminConfirmed(boolean adminConfirmed) { this.adminConfirmed = adminConfirmed; }

    public String getConfirmedBy() { return confirmedBy; }
    public void setConfirmedBy(String confirmedBy) { this.confirmedBy = confirmedBy; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getProcessedAt() { return processedAt; }
    public void setProcessedAt(LocalDateTime processedAt) { this.processedAt = processedAt; }

    /**
     * Enumeration of all possible trust score events.
     */
    public enum TrustEventType {
        ITEM_RETURNED(30, "Item successfully returned"),
        FOUND_ITEM_REPORTED(10, "Found item reported"),
        FIVE_STAR_FEEDBACK(15, "Received 5-star feedback"),
        PROFILE_VERIFIED(20, "College ID/profile verified"),
        ACTIVITY_STREAK_BONUS(25, "30-day activity streak bonus"),
        FALSE_CLAIM(-40, "False claim (admin confirmed)"),
        NO_SHOW_PICKUP(-20, "No-show to pickup"),
        SPAM_REPORT(-15, "Spam/duplicate report"),
        ONE_STAR_FEEDBACK(-10, "Received 1-star feedback"),
        INACTIVITY_DECAY(0, "60+ days inactive (5% decay)"); // Points calculated dynamically

        private final int defaultPoints;
        private final String description;

        TrustEventType(int defaultPoints, String description) {
            this.defaultPoints = defaultPoints;
            this.description = description;
        }

        public int getDefaultPoints() { return defaultPoints; }
        public String getDescription() { return description; }
    }
}