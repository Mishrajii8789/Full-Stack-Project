import apiClient from './axiosConfig';

const TRUST_URL = '/lostfound/trust';

/**
 * Service for trust score related API calls
 */

/**
 * Records a trust score event for a user
 * @param {string} username - The username
 * @param {string} eventType - The type of trust event
 * @param {string} description - Optional description
 * @param {string} relatedItemId - Optional related item ID
 * @returns {Promise} API response
 */
export const recordTrustEvent = (username, eventType, description = '', relatedItemId = null) => {
  return apiClient.post(`${TRUST_URL}/event`, {
    username,
    eventType,
    description,
    relatedItemId
  });
};

/**
 * Gets the trust tier information for a user
 * @param {string} username - The username to get tier for
 * @returns {Promise} API response with tier data
 */
export const getUserTrustTier = (username) => {
  return apiClient.get(`${TRUST_URL}/${username}/tier`);
};

/**
 * Gets the complete trust history for a user
 * @param {string} username - The username to get history for
 * @returns {Promise} API response with trust history
 */
export const getUserTrustHistory = (username) => {
  return apiClient.get(`${TRUST_URL}/${username}/history`);
};

/**
 * Gets trust statistics (admin only)
 * @returns {Promise} API response with trust statistics
 */
export const getTrustStatistics = () => {
  return apiClient.get(`${TRUST_URL}/statistics`);
};

/**
 * Gets events requiring admin confirmation (admin only)
 * @returns {Promise} API response with pending events
 */
export const getPendingConfirmations = () => {
  return apiClient.get(`${TRUST_URL}/admin/pending-confirmations`);
};

/**
 * Confirms a trust event (admin only)
 * @param {number} eventId - The event ID to confirm
 * @param {string} adminUsername - The admin's username
 * @param {string} confirmationNote - Optional confirmation note
 * @returns {Promise} API response
 */
export const confirmTrustEvent = (eventId, adminUsername, confirmationNote = '') => {
  return apiClient.post(`${TRUST_URL}/admin/confirm/${eventId}`, {
    adminUsername,
    confirmationNote
  });
};

/**
 * Manually triggers inactivity decay (admin only)
 * @returns {Promise} API response
 */
export const triggerInactivityDecay = () => {
  return apiClient.post(`${TRUST_URL}/admin/trigger-decay`);
};

/**
 * Gets scheduler information (admin only)
 * @returns {Promise} API response with scheduler info
 */
export const getSchedulerInfo = () => {
  return apiClient.get(`${TRUST_URL}/admin/scheduler-info`);
};

/**
 * Recalculates trust score for a user (admin only)
 * @param {string} username - The username to recalculate
 * @returns {Promise} API response
 */
export const recalculateUserScore = (username) => {
  return apiClient.post(`${TRUST_URL}/admin/recalculate/${username}`);
};

// Trust Event Types (must match backend enum)
export const TRUST_EVENT_TYPES = {
  ITEM_RETURNED: 'ITEM_RETURNED',
  FOUND_ITEM_REPORTED: 'FOUND_ITEM_REPORTED',
  FIVE_STAR_FEEDBACK: 'FIVE_STAR_FEEDBACK',
  PROFILE_VERIFIED: 'PROFILE_VERIFIED',
  ACTIVITY_STREAK_BONUS: 'ACTIVITY_STREAK_BONUS',
  FALSE_CLAIM: 'FALSE_CLAIM',
  NO_SHOW_PICKUP: 'NO_SHOW_PICKUP',
  SPAM_REPORT: 'SPAM_REPORT',
  ONE_STAR_FEEDBACK: 'ONE_STAR_FEEDBACK',
  INACTIVITY_DECAY: 'INACTIVITY_DECAY'
};

// Trust Tiers (must match backend enum)
export const TRUST_TIERS = {
  NEW_MEMBER: 'NEW_MEMBER',
  TRUSTED: 'TRUSTED',
  RELIABLE: 'RELIABLE',
  VERIFIED_GUARDIAN: 'VERIFIED_GUARDIAN',
  CAMPUS_HERO: 'CAMPUS_HERO'
};

/**
 * Helper function to record common trust events
 */
export const TrustEventHelpers = {
  /**
   * Records an item return event
   */
  recordItemReturn: (username, itemId) => {
    return recordTrustEvent(
      username, 
      TRUST_EVENT_TYPES.ITEM_RETURNED, 
      'Item successfully returned to owner', 
      itemId
    );
  },

  /**
   * Records a found item report event
   */
  recordFoundItemReport: (username, itemId) => {
    return recordTrustEvent(
      username, 
      TRUST_EVENT_TYPES.FOUND_ITEM_REPORTED, 
      'Reported a found item', 
      itemId
    );
  },

  /**
   * Records feedback event
   */
  recordFeedback: (username, rating, itemId) => {
    const eventType = rating >= 5 ? 
      TRUST_EVENT_TYPES.FIVE_STAR_FEEDBACK : 
      TRUST_EVENT_TYPES.ONE_STAR_FEEDBACK;
    
    return recordTrustEvent(
      username, 
      eventType, 
      `Received ${rating}-star feedback`, 
      itemId
    );
  },

  /**
   * Records profile verification
   */
  recordProfileVerification: (username) => {
    return recordTrustEvent(
      username, 
      TRUST_EVENT_TYPES.PROFILE_VERIFIED, 
      'College ID/profile verified'
    );
  },

  /**
   * Records a false claim (admin only)
   */
  recordFalseClaim: (username, itemId, description) => {
    return recordTrustEvent(
      username, 
      TRUST_EVENT_TYPES.FALSE_CLAIM, 
      description || 'False claim reported', 
      itemId
    );
  },

  /**
   * Records a no-show pickup
   */
  recordNoShowPickup: (username, itemId) => {
    return recordTrustEvent(
      username, 
      TRUST_EVENT_TYPES.NO_SHOW_PICKUP, 
      'Failed to show up for item pickup', 
      itemId
    );
  },

  /**
   * Records spam/duplicate report
   */
  recordSpamReport: (username, itemId) => {
    return recordTrustEvent(
      username, 
      TRUST_EVENT_TYPES.SPAM_REPORT, 
      'Spam or duplicate report detected', 
      itemId
    );
  }
};