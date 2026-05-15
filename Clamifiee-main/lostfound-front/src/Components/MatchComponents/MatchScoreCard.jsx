import React, { useState } from 'react';
import './MatchScoreCard.css';
import { API_URL } from '../../config';

const BASE_URL = API_URL;

function ScoreBar({ label, value, max, color }) {
    return (
        <div className="score-bar">
            <span className="score-bar__label">{label}</span>
            <div className="score-bar__track">
                <div
                    className="score-bar__fill"
                    style={{ width: `${(value / max) * 100}%`, background: color }}
                />
            </div>
            <span className="score-bar__val">{value}/{max}</span>
        </div>
    );
}

function ConfidenceRing({ score }) {
    const color = score >= 70 ? '#059669' : score >= 45 ? '#d97706' : '#dc2626';
    const label = score >= 70 ? 'High' : score >= 45 ? 'Medium' : 'Low';
    return (
        <div className="conf-ring" style={{ '--ring-color': color }}>
            <span className="conf-ring__score">{score}</span>
            <span className="conf-ring__label">{label}</span>
        </div>
    );
}

export default function MatchScoreCard({ suggestion, onClaim, onDismiss }) {
    const [expanded, setExpanded] = useState(false);
    const { foundItem, matchScore, categoryScore, colorScore, keywordScore, locationScore, dateScore } = suggestion;
    if (!foundItem) return null;

    const imgSrc = foundItem.imagePath ? `${BASE_URL}${foundItem.imagePath}` : null;

    return (
        <div className="msc-card">
            <div className="msc-top">
                {imgSrc ? (
                    <img src={imgSrc} alt={foundItem.foundItemName} className="msc-img" />
                ) : (
                    <div className="msc-img msc-img--placeholder">📦</div>
                )}

                <div className="msc-info">
                    <h4 className="msc-name">{foundItem.foundItemName}</h4>
                    <div className="msc-meta">
                        {foundItem.category && <span className="msc-chip">{foundItem.category}</span>}
                        {foundItem.color && <span className="msc-chip">{foundItem.color}</span>}
                    </div>
                    <p className="msc-location">📍 {foundItem.location || 'Unknown location'}</p>
                    <p className="msc-date">📅 Found: {foundItem.foundDate}</p>
                </div>

                <ConfidenceRing score={matchScore} />
            </div>

            <button className="msc-expand-btn" onClick={() => setExpanded(e => !e)}>
                {expanded ? '▲ Hide breakdown' : '▼ Score breakdown'}
            </button>

            {expanded && (
                <div className="msc-breakdown">
                    <ScoreBar label="Category" value={categoryScore} max={30} color="#7c3aed" />
                    <ScoreBar label="Keywords"  value={keywordScore}  max={25} color="#2563eb" />
                    <ScoreBar label="Color"     value={colorScore}    max={20} color="#059669" />
                    <ScoreBar label="Location"  value={locationScore} max={15} color="#d97706" />
                    <ScoreBar label="Date"      value={dateScore}     max={10} color="#dc2626" />
                </div>
            )}

            <div className="msc-actions">
                <button className="msc-btn msc-btn--claim" onClick={onClaim}>
                    🙋 This is mine!
                </button>
                <button className="msc-btn msc-btn--dismiss" onClick={onDismiss}>
                    ✕ Not a match
                </button>
            </div>
        </div>
    );
}
