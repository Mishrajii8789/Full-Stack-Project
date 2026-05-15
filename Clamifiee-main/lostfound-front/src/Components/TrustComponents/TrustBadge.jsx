import React, { useState, useEffect, useCallback } from 'react';
import { FaShieldAlt, FaStar, FaCrown, FaTrophy, FaUser } from 'react-icons/fa';
import './TrustBadge.css';

/**
 * TrustBadge component displays a user's trust tier as a colored badge.
 * Never shows the raw trust score, only the tier name and badge.
 */
const TrustBadge = ({ username, size = 'medium', showDetails = false, className = '' }) => {
  const [trustData, setTrustData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTrustData = useCallback(async () => {
    if (!username || username.trim() === '') {
      setError('Invalid username');
      setLoading(false);
      return;
    }
    
    console.log('TrustBadge: Fetching trust data for username:', username);
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`http://localhost:9595/lostfound/trust/${encodeURIComponent(username.trim())}/tier`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      console.log('TrustBadge: Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('TrustBadge: Received data:', data);
        
        // Also fetch the actual trust score
        const historyResponse = await fetch(`http://localhost:9595/lostfound/trust/${encodeURIComponent(username.trim())}/history`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });
        
        if (historyResponse.ok) {
          const historyData = await historyResponse.json();
          data.trustScore = historyData.currentScore || 0;
        }
        
        setTrustData(data);
      } else {
        console.error('TrustBadge: Failed to load trust data, status:', response.status);
        setError('Failed to load trust data');
      }
    } catch (err) {
      console.error('TrustBadge: Network error:', err);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    if (username) {
      fetchTrustData();
    }
  }, [username, fetchTrustData]);

  const getTierIcon = (tier) => {
    switch (tier) {
      case 'NEW_MEMBER': return <FaUser />;
      case 'TRUSTED': return <FaShieldAlt />;
      case 'RELIABLE': return <FaStar />;
      case 'VERIFIED_GUARDIAN': return <FaCrown />;
      case 'CAMPUS_HERO': return <FaTrophy />;
      default: return <FaUser />;
    }
  };

  const getTierGradient = (tier) => {
    switch (tier) {
      case 'NEW_MEMBER': return 'linear-gradient(135deg, #9CA3AF, #6B7280)';
      case 'TRUSTED': return 'linear-gradient(135deg, #3B82F6, #1D4ED8)';
      case 'RELIABLE': return 'linear-gradient(135deg, #10B981, #047857)';
      case 'VERIFIED_GUARDIAN': return 'linear-gradient(135deg, #F59E0B, #D97706)';
      case 'CAMPUS_HERO': return 'linear-gradient(135deg, #EF4444, #DC2626)';
      default: return 'linear-gradient(135deg, #9CA3AF, #6B7280)';
    }
  };

  if (loading) {
    return (
      <div className={`trust-badge trust-badge-${size} trust-badge-loading ${className}`}>
        <div className="trust-badge-spinner"></div>
        <span>Loading...</span>
      </div>
    );
  }

  if (error || !trustData) {
    return (
      <div className={`trust-badge trust-badge-${size} trust-badge-error ${className}`}>
        <FaUser />
        <span>New Member</span>
      </div>
    );
  }

  const badgeStyle = {
    background: getTierGradient(trustData.tier),
    color: 'white'
  };

  return (
    <div className={`trust-badge-container ${className}`}>
      <div 
        className={`trust-badge trust-badge-${size} trust-badge-${trustData.tier.toLowerCase()}`}
        style={badgeStyle}
        title={`${trustData.tierDisplayName} - ${trustData.trustScore || 0} points - ${trustData.maxActiveClaims} max claims`}
      >
        <div className="trust-badge-icon">
          {getTierIcon(trustData.tier)}
        </div>
        <div className="trust-badge-content">
          <span className="trust-badge-text">{trustData.tierDisplayName}</span>
          <span className="trust-badge-points">{trustData.trustScore || 0} pts</span>
        </div>
      </div>

      {showDetails && (
        <div className="trust-badge-details">
          <div className="trust-detail-item">
            <span className="trust-detail-label">Active Claims:</span>
            <span className="trust-detail-value">
              {trustData.currentActiveClaims} / {trustData.maxActiveClaims}
            </span>
          </div>
          
          {trustData.privileges.priorityNotifications && (
            <div className="trust-privilege">
              <FaStar className="privilege-icon" />
              <span>Priority Notifications</span>
            </div>
          )}
          
          {trustData.privileges.skipProofOfOwnership && (
            <div className="trust-privilege">
              <FaShieldAlt className="privilege-icon" />
              <span>Skip Proof of Ownership</span>
            </div>
          )}
          
          {trustData.privileges.featuredProfile && (
            <div className="trust-privilege">
              <FaCrown className="privilege-icon" />
              <span>Featured Profile</span>
            </div>
          )}
          
          {trustData.privileges.adminTrust && (
            <div className="trust-privilege">
              <FaTrophy className="privilege-icon" />
              <span>Admin Trust</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Simplified TrustBadge for inline use (just icon and tier name)
 */
export const InlineTrustBadge = ({ username, className = '' }) => {
  return <TrustBadge username={username} size="small" className={`inline-trust-badge ${className}`} />;
};

/**
 * Detailed TrustBadge for profile pages (shows privileges and details)
 */
export const DetailedTrustBadge = ({ username, className = '' }) => {
  return <TrustBadge username={username} size="large" showDetails={true} className={`detailed-trust-badge ${className}`} />;
};

export default TrustBadge;