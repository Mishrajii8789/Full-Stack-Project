-- Trust Score System Database Migration
-- Creates tables for trust_events and user_trust

-- Create trust_events table (append-only event log)
CREATE TABLE trust_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    points_awarded INT NOT NULL,
    description VARCHAR(500),
    related_item_id VARCHAR(255),
    admin_confirmed BOOLEAN DEFAULT FALSE,
    confirmed_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    
    INDEX idx_username (username),
    INDEX idx_event_type (event_type),
    INDEX idx_created_at (created_at),
    INDEX idx_admin_confirmed (admin_confirmed),
    INDEX idx_related_item (related_item_id)
);

-- Create user_trust table (current trust data)
CREATE TABLE user_trust (
    username VARCHAR(255) PRIMARY KEY,
    trust_score INT NOT NULL DEFAULT 500,
    trust_tier VARCHAR(50) NOT NULL DEFAULT 'NEW_MEMBER',
    activity_streak_days INT DEFAULT 0,
    last_active_date DATE,
    last_score_calculation TIMESTAMP,
    total_items_returned INT DEFAULT 0,
    total_items_found INT DEFAULT 0,
    active_claims_count INT DEFAULT 0,
    profile_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_trust_score (trust_score),
    INDEX idx_trust_tier (trust_tier),
    INDEX idx_last_active (last_active_date),
    INDEX idx_activity_streak (activity_streak_days),
    INDEX idx_profile_verified (profile_verified)
);

-- Insert initial trust records for existing users
INSERT INTO user_trust (username, trust_score, trust_tier, created_at, updated_at)
SELECT 
    u.username,
    500 as trust_score,
    'NEW_MEMBER' as trust_tier,
    NOW() as created_at,
    NOW() as updated_at
FROM lostfound_user u
WHERE u.username NOT IN (SELECT username FROM user_trust)
ON DUPLICATE KEY UPDATE username = username;

-- Create sample trust events for testing
INSERT INTO trust_events (username, event_type, points_awarded, description, created_at) VALUES
('Tulip', 'PROFILE_VERIFIED', 20, 'Profile verified during system initialization', NOW()),
('Tulip', 'FOUND_ITEM_REPORTED', 10, 'Reported found item during system testing', NOW()),
('Jasmine', 'PROFILE_VERIFIED', 20, 'Profile verified during system initialization', NOW()),
('Marigold', 'FOUND_ITEM_REPORTED', 10, 'Reported found item during system testing', NOW());

-- Update user_trust records based on sample events
UPDATE user_trust SET 
    trust_score = 520,
    trust_tier = 'TRUSTED',
    profile_verified = TRUE,
    total_items_found = 1,
    last_score_calculation = NOW(),
    updated_at = NOW()
WHERE username = 'Tulip';

UPDATE user_trust SET 
    trust_score = 520,
    trust_tier = 'TRUSTED',
    profile_verified = TRUE,
    last_score_calculation = NOW(),
    updated_at = NOW()
WHERE username = 'Jasmine';

UPDATE user_trust SET 
    trust_score = 510,
    trust_tier = 'TRUSTED',
    total_items_found = 1,
    last_score_calculation = NOW(),
    updated_at = NOW()
WHERE username = 'Marigold';

-- Add constraints for data integrity
ALTER TABLE trust_events 
ADD CONSTRAINT chk_points_range 
CHECK (points_awarded BETWEEN -100 AND 100);

ALTER TABLE user_trust 
ADD CONSTRAINT chk_score_range 
CHECK (trust_score BETWEEN 0 AND 1000);

ALTER TABLE user_trust 
ADD CONSTRAINT chk_streak_positive 
CHECK (activity_streak_days >= 0);

ALTER TABLE user_trust 
ADD CONSTRAINT chk_claims_positive 
CHECK (active_claims_count >= 0);

COMMIT;