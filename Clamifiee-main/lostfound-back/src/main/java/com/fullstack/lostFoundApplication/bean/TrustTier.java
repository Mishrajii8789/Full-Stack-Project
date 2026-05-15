package com.fullstack.lostFoundApplication.bean;

/**
 * Trust tier enumeration defining score ranges, display names, and user privileges.
 * Each tier represents a different level of trust and access within the system.
 */
public enum TrustTier {
    NEW_MEMBER(0, 199, "New Member", "#9CA3AF", 1, false, false, false, false),
    TRUSTED(200, 399, "Trusted", "#3B82F6", 3, false, false, false, false),
    RELIABLE(400, 599, "Reliable", "#10B981", 5, true, false, false, false),
    VERIFIED_GUARDIAN(600, 799, "Verified Guardian", "#F59E0B", 10, true, true, false, false),
    CAMPUS_HERO(800, 1000, "Campus Hero", "#EF4444", 15, true, true, true, true);

    private final int minScore;
    private final int maxScore;
    private final String displayName;
    private final String badgeColor;
    private final int maxActiveClaims;
    private final boolean priorityNotifications;
    private final boolean skipProofOfOwnership;
    private final boolean featuredProfile;
    private final boolean adminTrust;

    TrustTier(int minScore, int maxScore, String displayName, String badgeColor, 
              int maxActiveClaims, boolean priorityNotifications, boolean skipProofOfOwnership,
              boolean featuredProfile, boolean adminTrust) {
        this.minScore = minScore;
        this.maxScore = maxScore;
        this.displayName = displayName;
        this.badgeColor = badgeColor;
        this.maxActiveClaims = maxActiveClaims;
        this.priorityNotifications = priorityNotifications;
        this.skipProofOfOwnership = skipProofOfOwnership;
        this.featuredProfile = featuredProfile;
        this.adminTrust = adminTrust;
    }

    /**
     * Determines the trust tier based on a user's trust score.
     * 
     * @param score The user's trust score (0-1000)
     * @return The corresponding TrustTier
     */
    public static TrustTier getTierByScore(int score) {
        for (TrustTier tier : values()) {
            if (score >= tier.minScore && score <= tier.maxScore) {
                return tier;
            }
        }
        return NEW_MEMBER; // Default fallback
    }

    /**
     * Checks if a user with this tier can make a new claim based on their current active claims.
     * 
     * @param currentActiveClaims The number of currently active claims
     * @return true if the user can make another claim, false otherwise
     */
    public boolean canMakeClaim(int currentActiveClaims) {
        return currentActiveClaims < this.maxActiveClaims;
    }

    // Getters
    public int getMinScore() { return minScore; }
    public int getMaxScore() { return maxScore; }
    public String getDisplayName() { return displayName; }
    public String getBadgeColor() { return badgeColor; }
    public int getMaxActiveClaims() { return maxActiveClaims; }
    public boolean hasPriorityNotifications() { return priorityNotifications; }
    public boolean canSkipProofOfOwnership() { return skipProofOfOwnership; }
    public boolean hasFeaturedProfile() { return featuredProfile; }
    public boolean hasAdminTrust() { return adminTrust; }
}