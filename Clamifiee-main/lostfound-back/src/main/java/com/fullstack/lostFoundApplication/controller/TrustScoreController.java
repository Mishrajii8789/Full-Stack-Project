package com.fullstack.lostFoundApplication.controller;

import com.fullstack.lostFoundApplication.bean.TrustEvent;
import com.fullstack.lostFoundApplication.bean.TrustEvent.TrustEventType;
import com.fullstack.lostFoundApplication.bean.TrustTier;
import com.fullstack.lostFoundApplication.bean.UserTrust;
import com.fullstack.lostFoundApplication.service.TrustScoreService;
import com.fullstack.lostFoundApplication.service.TrustDecayScheduler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST controller for trust score operations.
 * Provides endpoints for recording events, retrieving user trust data, and admin functions.
 */
@RestController
@RequestMapping("/lostfound/trust")
public class TrustScoreController {

    @Autowired
    private TrustScoreService trustScoreService;

    @Autowired
    private TrustDecayScheduler trustDecayScheduler;

    /**
     * Records a new trust score event for a user.
     * 
     * @param eventRequest The event details
     * @return ResponseEntity with the created event or error message
     */
    @PostMapping("/event")
    public ResponseEntity<?> recordTrustEvent(@RequestBody TrustEventRequest eventRequest) {
        try {
            // Input validation
            if (eventRequest.getUsername() == null || eventRequest.getUsername().trim().isEmpty()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Username is required");
                return ResponseEntity.badRequest().body(errorResponse);
            }
            
            if (eventRequest.getEventType() == null) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Event type is required");
                return ResponseEntity.badRequest().body(errorResponse);
            }
            
            TrustEvent event = trustScoreService.recordEvent(
                eventRequest.getUsername().trim(),
                eventRequest.getEventType(),
                eventRequest.getDescription(),
                eventRequest.getRelatedItemId()
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("eventId", event.getId());
            response.put("requiresConfirmation", event.requiresAdminConfirmation());
            response.put("message", event.requiresAdminConfirmation() ? 
                "Event recorded but requires admin confirmation" : "Event recorded and processed");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to record trust event");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Gets the trust tier for a specific user.
     * 
     * @param username The username to get tier for
     * @return ResponseEntity with user's trust tier information
     */
    @GetMapping("/{username}/tier")
    public ResponseEntity<?> getUserTier(@PathVariable String username) {
        try {
            // Input validation
            if (username == null || username.trim().isEmpty()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Username is required");
                return ResponseEntity.badRequest().body(errorResponse);
            }
            
            UserTrust userTrust = trustScoreService.getUserTrust(username.trim());
            TrustTier tier = userTrust.getTrustTier();
            
            Map<String, Object> response = new HashMap<>();
            response.put("username", username.trim());
            response.put("tier", tier.name());
            response.put("tierDisplayName", tier.getDisplayName());
            response.put("badgeColor", tier.getBadgeColor());
            response.put("maxActiveClaims", tier.getMaxActiveClaims());
            response.put("currentActiveClaims", userTrust.getActiveClaimsCount());
            response.put("canMakeClaim", userTrust.canMakeNewClaim());
            response.put("privileges", Map.of(
                "priorityNotifications", tier.hasPriorityNotifications(),
                "skipProofOfOwnership", tier.canSkipProofOfOwnership(),
                "featuredProfile", tier.hasFeaturedProfile(),
                "adminTrust", tier.hasAdminTrust()
            ));
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to get user tier");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Gets the trust event history for a specific user.
     * 
     * @param username The username to get history for
     * @return ResponseEntity with user's trust event history
     */
    @GetMapping("/{username}/history")
    public ResponseEntity<?> getUserHistory(@PathVariable String username) {
        try {
            List<TrustEvent> events = trustScoreService.getUserEventHistory(username);
            UserTrust userTrust = trustScoreService.getUserTrust(username);
            
            Map<String, Object> response = new HashMap<>();
            response.put("username", username);
            response.put("currentScore", userTrust.getTrustScore());
            response.put("currentTier", userTrust.getTrustTier().getDisplayName());
            response.put("activityStreak", userTrust.getActivityStreakDays());
            response.put("totalItemsReturned", userTrust.getTotalItemsReturned());
            response.put("totalItemsFound", userTrust.getTotalItemsFound());
            response.put("profileVerified", userTrust.isProfileVerified());
            response.put("events", events);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to get user history: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Gets trust statistics for admin dashboard.
     * Requires admin role.
     * 
     * @return ResponseEntity with trust statistics
     */
    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getTrustStatistics() {
        try {
            TrustScoreService.TrustStatistics stats = trustScoreService.getTrustStatistics();
            return ResponseEntity.ok(stats);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to get trust statistics: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Gets all events requiring admin confirmation.
     * Requires admin role.
     * 
     * @return ResponseEntity with list of unconfirmed events
     */
    @GetMapping("/admin/pending-confirmations")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getPendingConfirmations() {
        try {
            List<TrustEvent> pendingEvents = trustScoreService.getEventsRequiringConfirmation();
            return ResponseEntity.ok(pendingEvents);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to get pending confirmations: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Confirms a trust event that requires admin approval.
     * Requires admin role.
     * 
     * @param eventId The ID of the event to confirm
     * @param confirmationRequest The confirmation details
     * @return ResponseEntity with confirmation result
     */
    @PostMapping("/admin/confirm/{eventId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> confirmEvent(@PathVariable Long eventId, 
                                        @RequestBody EventConfirmationRequest confirmationRequest) {
        try {
            boolean confirmed = trustScoreService.confirmEvent(eventId, confirmationRequest.getAdminUsername());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", confirmed);
            response.put("message", confirmed ? "Event confirmed and processed" : "Event not found");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to confirm event: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Manually triggers the inactivity decay process.
     * Requires admin role. For testing or emergency use.
     * 
     * @return ResponseEntity with decay process result
     */
    @PostMapping("/admin/trigger-decay")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> triggerDecay() {
        try {
            String result = trustDecayScheduler.triggerManualDecay();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", result);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to trigger decay: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Gets scheduler information for monitoring.
     * Requires admin role.
     * 
     * @return ResponseEntity with scheduler status
     */
    @GetMapping("/admin/scheduler-info")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getSchedulerInfo() {
        try {
            String info = trustDecayScheduler.getScheduleInfo();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("info", info);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to get scheduler info: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Recalculates trust score for a specific user.
     * Requires admin role.
     * 
     * @param username The username to recalculate score for
     * @return ResponseEntity with recalculation result
     */
    @PostMapping("/admin/recalculate/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> recalculateUserScore(@PathVariable String username) {
        try {
            UserTrust userTrust = trustScoreService.recalculateScore(username);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("username", username);
            response.put("newScore", userTrust.getTrustScore());
            response.put("newTier", userTrust.getTrustTier().getDisplayName());
            response.put("message", "Score recalculated successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to recalculate score: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Request DTO for trust events.
     */
    public static class TrustEventRequest {
        private String username;
        private TrustEventType eventType;
        private String description;
        private String relatedItemId;

        // Getters and setters
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public TrustEventType getEventType() { return eventType; }
        public void setEventType(TrustEventType eventType) { this.eventType = eventType; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getRelatedItemId() { return relatedItemId; }
        public void setRelatedItemId(String relatedItemId) { this.relatedItemId = relatedItemId; }
    }

    /**
     * Request DTO for event confirmations.
     */
    public static class EventConfirmationRequest {
        private String adminUsername;
        private String confirmationNote;

        // Getters and setters
        public String getAdminUsername() { return adminUsername; }
        public void setAdminUsername(String adminUsername) { this.adminUsername = adminUsername; }
        public String getConfirmationNote() { return confirmationNote; }
        public void setConfirmationNote(String confirmationNote) { this.confirmationNote = confirmationNote; }
    }
}