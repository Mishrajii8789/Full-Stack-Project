import React, { useEffect, useState } from 'react';
import { getPendingClaims, approveClaim, rejectClaim } from '../../Services/ClaimService';
import './AdminClaimReview.css';
import Toast from '../Toast';
import { API_URL } from '../../config';

const BASE_URL = API_URL;

export default function AdminClaimReview() {
    const [claims, setClaims] = useState([]);
    const [selected, setSelected] = useState(null);
    const [adminNote, setAdminNote] = useState('');
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        fetchClaims();
    }, []);

    const fetchClaims = () => {
        setLoading(true);
        getPendingClaims()
            .then(r => setClaims(r.data))
            .catch(() => setClaims([]))
            .finally(() => setLoading(false));
    };

    const handleApprove = async () => {
        if (!selected) return;
        setActionLoading(true);
        try {
            await approveClaim(selected.id, adminNote);
            setClaims(prev => prev.filter(c => c.id !== selected.id));
            setSelected(null);
            setAdminNote('');
            setToast({ message: 'Claim approved! Both parties have been notified.', type: 'success' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selected || !adminNote.trim()) {
            setToast({ message: 'Please provide a reason for rejection.', type: 'error' });
            return;
        }
        setActionLoading(true);
        try {
            await rejectClaim(selected.id, adminNote);
            setClaims(prev => prev.filter(c => c.id !== selected.id));
            setSelected(null);
            setAdminNote('');
            setToast({ message: 'Claim rejected. The claimant has been notified.', type: 'info' });
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div className="acr-loading">Loading pending claims...</div>;

    return (
        <>
        <div className="acr-layout">
            {/* Left: claim list */}
            <div className="acr-list">
                <h3 className="acr-list-title">
                    Pending Claims
                    <span className="acr-badge">{claims.length}</span>
                </h3>
                {claims.length === 0 && (
                    <div className="acr-empty">✅ No pending claims</div>
                )}
                {claims.map(c => (
                    <div
                        key={c.id}
                        className={`acr-item ${selected?.id === c.id ? 'acr-item--active' : ''}`}
                        onClick={() => { setSelected(c); setAdminNote(''); }}
                    >
                        <div className="acr-item-top">
                            <span className="acr-item-id">Claim #{c.id}</span>
                            <span className="acr-item-status acr-item-status--pending">PENDING</span>
                        </div>
                        <p className="acr-item-info">Item: <strong>{c.foundItemId}</strong></p>
                        <p className="acr-item-info">By: <strong>{c.claimantUsername}</strong></p>
                        <p className="acr-item-date">{c.submittedAt?.slice(0, 10)}</p>
                    </div>
                ))}
            </div>

            {/* Right: claim detail */}
            <div className="acr-detail">
                {!selected ? (
                    <div className="acr-detail-empty">
                        <span>👈</span>
                        <p>Select a claim to review</p>
                    </div>
                ) : (
                    <>
                        <div className="acr-detail-header">
                            <h3>Claim #{selected.id}</h3>
                            <div className="acr-detail-meta">
                                <span>Found Item: <strong>{selected.foundItemId}</strong></span>
                                <span>Claimant: <strong>{selected.claimantUsername}</strong></span>
                                <span>Submitted: {selected.submittedAt?.slice(0, 16).replace('T', ' ')}</span>
                            </div>
                        </div>

                        {/* Verification answers */}
                        <div className="acr-section">
                            <h4 className="acr-section-title">Verification Answers</h4>
                            {selected.answers?.length === 0 && <p className="acr-none">No answers provided</p>}
                            {selected.answers?.map((a, i) => (
                                <div key={i} className="acr-answer">
                                    <span className="acr-answer-q">{a.questionText}</span>
                                    <span className="acr-answer-a">{a.answer || '—'}</span>
                                </div>
                            ))}
                        </div>

                        {/* Proof files */}
                        <div className="acr-section">
                            <h4 className="acr-section-title">Proof Files ({selected.proofs?.length || 0})</h4>
                            {selected.proofs?.length === 0 && <p className="acr-none">No proof uploaded</p>}
                            <div className="acr-proofs">
                                {selected.proofs?.map(p => (
                                    <a
                                        key={p.id}
                                        href={`${BASE_URL}${p.filePath}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="acr-proof-thumb"
                                    >
                                        <span className="acr-proof-icon">📄</span>
                                        <span className="acr-proof-type">{p.proofType}</span>
                                        <span className="acr-proof-name">{p.originalName}</span>
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Admin action */}
                        <div className="acr-section">
                            <h4 className="acr-section-title">Admin Decision</h4>
                            <textarea
                                className="acr-note"
                                rows={3}
                                placeholder="Add a note (required for rejection)..."
                                value={adminNote}
                                onChange={e => setAdminNote(e.target.value)}
                            />
                            <div className="acr-actions">
                                <button
                                    className="acr-btn acr-btn--approve"
                                    disabled={actionLoading}
                                    onClick={handleApprove}
                                >
                                    {actionLoading ? '...' : '✅ Approve Claim'}
                                </button>
                                <button
                                    className="acr-btn acr-btn--reject"
                                    disabled={actionLoading}
                                    onClick={handleReject}
                                >
                                    {actionLoading ? '...' : '❌ Reject Claim'}
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </>
    );
}
