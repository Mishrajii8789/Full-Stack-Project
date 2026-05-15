import React, { useEffect, useState, useCallback } from 'react';
import { getMatchSuggestionsForLost, dismissMatch, rerunMatchingForLost } from '../../Services/MatchService';
import MatchScoreCard from './MatchScoreCard';
import './SuggestedMatches.css';

export default function SuggestedMatches({ lostItemId, onClaimClick }) {
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading]         = useState(true);
    const [retried, setRetried]         = useState(false);

    const load = useCallback(async (triggerRerun = false) => {
        if (!lostItemId) return;
        setLoading(true);
        try {
            // Optionally re-run the matching engine first
            if (triggerRerun) {
                try { await rerunMatchingForLost(lostItemId); } catch {}
            }
            const r = await getMatchSuggestionsForLost(lostItemId, 10);
            const data = r.data || [];
            setSuggestions(data);

            // If still empty after first load, trigger a re-run once automatically
            if (data.length === 0 && !triggerRerun && !retried) {
                setRetried(true);
                setLoading(false);
                // Re-run matching engine and reload
                load(true);
                return;
            }
        } catch {
            setSuggestions([]);
        } finally {
            setLoading(false);
        }
    }, [lostItemId, retried]);

    useEffect(() => {
        load(false);
    }, [lostItemId]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleDismiss = async (matchId, foundItemId) => {
        try { await dismissMatch(lostItemId, foundItemId); } catch {}
        setSuggestions(prev => prev.filter(s => s.matchId !== matchId));
    };

    const handleRefresh = () => {
        setRetried(false);
        load(true);
    };

    if (loading) return (
        <div className="sm-loading">
            <div className="sm-spinner" />
            <span>Scanning for matches…</span>
        </div>
    );

    if (suggestions.length === 0) return (
        <div className="sm-empty">
            <span className="sm-empty__icon">🔍</span>
            <p>No matches found yet.</p>
            <button className="sm-refresh-btn" onClick={handleRefresh}>
                🔄 Re-scan now
            </button>
        </div>
    );

    return (
        <div className="sm-container">
            <div className="sm-header">
                <h3 className="sm-title">Suggested Matches</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="sm-count">{suggestions.length} found</span>
                    <button className="sm-refresh-btn sm-refresh-btn--small" onClick={handleRefresh} title="Re-scan">
                        🔄
                    </button>
                </div>
            </div>
            <div className="sm-list">
                {suggestions.map(s => (
                    <MatchScoreCard
                        key={s.matchId}
                        suggestion={s}
                        onClaim={() => onClaimClick && onClaimClick(s.foundItem)}
                        onDismiss={() => handleDismiss(s.matchId, s.foundItem?.foundItemId)}
                    />
                ))}
            </div>
        </div>
    );
}
