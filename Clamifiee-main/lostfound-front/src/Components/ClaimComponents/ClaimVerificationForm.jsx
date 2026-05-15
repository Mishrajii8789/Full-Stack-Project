import React, { useState } from 'react';
import { submitClaim, uploadProof } from '../../Services/ClaimService';
import './ClaimVerificationForm.css';

// Dynamic questions per category
const QUESTIONS_BY_CATEGORY = {
    default: [
        { key: 'color',        text: 'What is the color of the item?' },
        { key: 'brand',        text: 'What is the brand or make?' },
        { key: 'unique_marks', text: 'Any unique marks, scratches, or stickers?' },
        { key: 'last_location',text: 'Where did you last have it?' },
        { key: 'lost_date',    text: 'When approximately did you lose it?' },
    ],
    electronics: [
        { key: 'brand',        text: 'What is the brand and model?' },
        { key: 'color',        text: 'What is the color?' },
        { key: 'serial_hint',  text: 'Do you remember any part of the serial number or IMEI?' },
        { key: 'unique_marks', text: 'Any stickers, scratches, or case details?' },
        { key: 'last_location',text: 'Where did you last use it?' },
    ],
    bags: [
        { key: 'brand',        text: 'What is the brand?' },
        { key: 'color',        text: 'What is the color and material?' },
        { key: 'contents',     text: 'What was inside the bag when lost?' },
        { key: 'unique_marks', text: 'Any unique marks, keychains, or patches?' },
        { key: 'last_location',text: 'Where did you last have it?' },
    ],
    accessories: [
        { key: 'brand',        text: 'What is the brand?' },
        { key: 'color',        text: 'What is the color?' },
        { key: 'unique_marks', text: 'Any engravings or unique features?' },
        { key: 'purchase_date',text: 'Approximate purchase date?' },
        { key: 'last_location',text: 'Where did you last have it?' },
    ],
};

const PROOF_TYPES = ['BILL', 'PHOTO', 'COLLEGE_ID', 'OTHER'];

function getQuestions(category) {
    if (!category) return QUESTIONS_BY_CATEGORY.default;
    const key = category.toLowerCase();
    if (key.includes('laptop') || key.includes('phone') || key.includes('tablet') ||
        key.includes('electronic') || key.includes('charger')) return QUESTIONS_BY_CATEGORY.electronics;
    if (key.includes('bag') || key.includes('backpack') || key.includes('wallet'))
        return QUESTIONS_BY_CATEGORY.bags;
    if (key.includes('watch') || key.includes('keys') || key.includes('jewel') ||
        key.includes('accessory')) return QUESTIONS_BY_CATEGORY.accessories;
    return QUESTIONS_BY_CATEGORY.default;
}

export default function ClaimVerificationForm({ foundItem, lostItemId, onSuccess, onClose }) {
    const [step, setStep] = useState(1); // 1=questions, 2=proof, 3=review
    const [answers, setAnswers] = useState({});
    const [proofFiles, setProofFiles] = useState([]); // [{file, proofType}]
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const questions = getQuestions(foundItem?.category);

    const handleAnswerChange = (key, value) => {
        setAnswers(prev => ({ ...prev, [key]: value }));
    };

    const handleAddProof = (e) => {
        const file = e.target.files[0];
        if (file) setProofFiles(prev => [...prev, { file, proofType: 'PHOTO' }]);
    };

    const handleProofTypeChange = (idx, type) => {
        setProofFiles(prev => prev.map((p, i) => i === idx ? { ...p, proofType: type } : p));
    };

    const handleRemoveProof = (idx) => {
        setProofFiles(prev => prev.filter((_, i) => i !== idx));
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        setError('');
        try {
            const payload = {
                foundItemId: foundItem.foundItemId,
                lostItemId: lostItemId || null,
                answers: questions.map(q => ({
                    questionKey: q.key,
                    questionText: q.text,
                    answer: answers[q.key] || '',
                })),
            };
            const res = await submitClaim(payload);
            const newClaimId = res.data.id;

            // Upload proofs
            for (const { file, proofType } of proofFiles) {
                await uploadProof(newClaimId, file, proofType);
            }

            onSuccess && onSuccess(res.data);
        } catch (e) {
            setError(e.response?.data?.error || 'Submission failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const allAnswered = questions.every(q => (answers[q.key] || '').trim().length > 0);

    return (
        <div className="cvf-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="cvf-modal">
                {/* Header */}
                <div className="cvf-header">
                    <div>
                        <h2 className="cvf-title">Claim Verification</h2>
                        <p className="cvf-subtitle">Claiming: <strong>{foundItem?.foundItemName}</strong></p>
                    </div>
                    <button className="cvf-close" onClick={onClose}>✕</button>
                </div>

                {/* Step indicator */}
                <div className="cvf-steps">
                    {['Questions', 'Proof', 'Review'].map((label, i) => (
                        <div key={i} className={`cvf-step ${step === i + 1 ? 'cvf-step--active' : ''} ${step > i + 1 ? 'cvf-step--done' : ''}`}>
                            <div className="cvf-step__dot">{step > i + 1 ? '✓' : i + 1}</div>
                            <span>{label}</span>
                        </div>
                    ))}
                </div>

                {/* Step 1: Questions */}
                {step === 1 && (
                    <div className="cvf-body">
                        <p className="cvf-info">Answer these questions to verify ownership. Be as specific as possible.</p>
                        {questions.map(q => (
                            <div key={q.key} className="cvf-field">
                                <label className="cvf-label">{q.text} <span className="cvf-required">*</span></label>
                                <textarea
                                    className="cvf-textarea"
                                    rows={2}
                                    placeholder="Your answer..."
                                    value={answers[q.key] || ''}
                                    onChange={e => handleAnswerChange(q.key, e.target.value)}
                                />
                            </div>
                        ))}
                        <button
                            className="cvf-btn cvf-btn--primary"
                            disabled={!allAnswered}
                            onClick={() => setStep(2)}
                        >
                            Next: Upload Proof →
                        </button>
                    </div>
                )}

                {/* Step 2: Proof upload */}
                {step === 2 && (
                    <div className="cvf-body">
                        <p className="cvf-info">Upload optional proof of ownership (bill, photo, college ID). This helps speed up approval.</p>

                        <label className="cvf-upload-zone">
                            <input type="file" accept="image/*,.pdf" onChange={handleAddProof} hidden />
                            <span className="cvf-upload-icon">📎</span>
                            <span>Click to add a file</span>
                            <span className="cvf-upload-hint">Image or PDF, max 10MB</span>
                        </label>

                        {proofFiles.map((p, i) => (
                            <div key={i} className="cvf-proof-row">
                                <span className="cvf-proof-name">📄 {p.file.name}</span>
                                <select
                                    className="cvf-proof-type"
                                    value={p.proofType}
                                    onChange={e => handleProofTypeChange(i, e.target.value)}
                                >
                                    {PROOF_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                                <button className="cvf-proof-remove" onClick={() => handleRemoveProof(i)}>✕</button>
                            </div>
                        ))}

                        <div className="cvf-nav">
                            <button className="cvf-btn cvf-btn--secondary" onClick={() => setStep(1)}>← Back</button>
                            <button className="cvf-btn cvf-btn--primary" onClick={() => setStep(3)}>
                                Next: Review →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Review & Submit */}
                {step === 3 && (
                    <div className="cvf-body">
                        <p className="cvf-info">Review your answers before submitting.</p>

                        <div className="cvf-review-list">
                            {questions.map(q => (
                                <div key={q.key} className="cvf-review-item">
                                    <span className="cvf-review-q">{q.text}</span>
                                    <span className="cvf-review-a">{answers[q.key] || '—'}</span>
                                </div>
                            ))}
                        </div>

                        {proofFiles.length > 0 && (
                            <p className="cvf-proof-summary">
                                📎 {proofFiles.length} proof file(s) attached
                            </p>
                        )}

                        {error && <p className="cvf-error">{error}</p>}

                        <div className="cvf-nav">
                            <button className="cvf-btn cvf-btn--secondary" onClick={() => setStep(2)}>← Back</button>
                            <button
                                className="cvf-btn cvf-btn--submit"
                                disabled={submitting}
                                onClick={handleSubmit}
                            >
                                {submitting ? 'Submitting...' : '✅ Submit Claim'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
