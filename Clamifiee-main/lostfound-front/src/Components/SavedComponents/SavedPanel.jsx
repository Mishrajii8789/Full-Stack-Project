import React, { useEffect, useState } from 'react';
import {
    getMySavedSearches, saveSearch, deleteSavedSearch,
    getMyBookmarks, removeFoundBookmark, removeLostBookmark
} from '../../Services/SavedSearchService';
import './SavedPanel.css';

export default function SavedPanel({ onApplySearch }) {
    const [tab, setTab]                   = useState('searches'); // 'searches' | 'bookmarks'
    const [searches, setSearches]         = useState([]);
    const [bookmarks, setBookmarks]       = useState([]);
    const [loading, setLoading]           = useState(true);
    const [showForm, setShowForm]         = useState(false);
    const [form, setForm]                 = useState({ label: '', keyword: '', category: '', color: '', location: '' });
    const [saving, setSaving]             = useState(false);
    const [error, setError]               = useState('');

    useEffect(() => {
        Promise.all([getMySavedSearches(), getMyBookmarks()])
            .then(([s, b]) => {
                setSearches(s.data || []);
                setBookmarks(b.data || []);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const handleSaveSearch = async () => {
        if (!form.label.trim()) { setError('Label is required'); return; }
        setSaving(true);
        setError('');
        try {
            const res = await saveSearch(form);
            setSearches(prev => [res.data, ...prev]);
            setForm({ label: '', keyword: '', category: '', color: '', location: '' });
            setShowForm(false);
        } catch (e) {
            setError(e.response?.data?.error || 'Failed to save');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteSearch = async (id) => {
        await deleteSavedSearch(id);
        setSearches(prev => prev.filter(s => s.id !== id));
    };

    const handleRemoveBookmark = async (bm) => {
        if (bm.itemType === 'FOUND') await removeFoundBookmark(bm.foundItemId);
        else await removeLostBookmark(bm.lostItemId);
        setBookmarks(prev => prev.filter(b => b.id !== bm.id));
    };

    return (
        <div className="saved-panel">
            <div className="saved-tabs">
                <button
                    className={`saved-tab ${tab === 'searches' ? 'saved-tab--active' : ''}`}
                    onClick={() => setTab('searches')}
                >
                    🔍 Saved Searches
                    {searches.length > 0 && <span className="saved-count">{searches.length}</span>}
                </button>
                <button
                    className={`saved-tab ${tab === 'bookmarks' ? 'saved-tab--active' : ''}`}
                    onClick={() => setTab('bookmarks')}
                >
                    🔖 Bookmarks
                    {bookmarks.length > 0 && <span className="saved-count">{bookmarks.length}</span>}
                </button>
            </div>

            {loading ? (
                <div className="saved-loading">Loading...</div>
            ) : tab === 'searches' ? (
                <div className="saved-content">
                    <button className="saved-add-btn" onClick={() => setShowForm(p => !p)}>
                        {showForm ? '✕ Cancel' : '+ Save Current Search'}
                    </button>

                    {showForm && (
                        <div className="saved-form">
                            <input
                                className="saved-input"
                                placeholder="Label (e.g. black wallet near library) *"
                                value={form.label}
                                onChange={e => setForm(p => ({ ...p, label: e.target.value }))}
                            />
                            <input
                                className="saved-input"
                                placeholder="Keyword"
                                value={form.keyword}
                                onChange={e => setForm(p => ({ ...p, keyword: e.target.value }))}
                            />
                            <input
                                className="saved-input"
                                placeholder="Category"
                                value={form.category}
                                onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                            />
                            <input
                                className="saved-input"
                                placeholder="Color"
                                value={form.color}
                                onChange={e => setForm(p => ({ ...p, color: e.target.value }))}
                            />
                            <input
                                className="saved-input"
                                placeholder="Location"
                                value={form.location}
                                onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
                            />
                            {error && <p className="saved-error">{error}</p>}
                            <button
                                className="saved-save-btn"
                                onClick={handleSaveSearch}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Search'}
                            </button>
                        </div>
                    )}

                    {searches.length === 0 && !showForm && (
                        <div className="saved-empty">
                            <span>🔍</span>
                            <p>No saved searches yet</p>
                        </div>
                    )}

                    {searches.map(s => (
                        <div key={s.id} className="saved-item">
                            <div className="saved-item-info">
                                <span className="saved-item-label">{s.label}</span>
                                <div className="saved-item-tags">
                                    {s.keyword  && <span className="saved-tag">🔤 {s.keyword}</span>}
                                    {s.category && <span className="saved-tag">📦 {s.category}</span>}
                                    {s.color    && <span className="saved-tag">🎨 {s.color}</span>}
                                    {s.location && <span className="saved-tag">📍 {s.location}</span>}
                                </div>
                            </div>
                            <div className="saved-item-actions">
                                {onApplySearch && (
                                    <button
                                        className="saved-apply-btn"
                                        onClick={() => onApplySearch(s)}
                                    >
                                        Apply
                                    </button>
                                )}
                                <button
                                    className="saved-delete-btn"
                                    onClick={() => handleDeleteSearch(s.id)}
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="saved-content">
                    {bookmarks.length === 0 && (
                        <div className="saved-empty">
                            <span>🔖</span>
                            <p>No bookmarks yet. Bookmark items from the Lost/Found pages.</p>
                        </div>
                    )}
                    {bookmarks.map(bm => (
                        <div key={bm.id} className="saved-item">
                            <div className="saved-item-info">
                                <span className={`saved-type-badge saved-type-badge--${bm.itemType.toLowerCase()}`}>
                                    {bm.itemType}
                                </span>
                                <span className="saved-item-label">{bm.itemName}</span>
                                <span className="saved-item-id">
                                    #{bm.foundItemId || bm.lostItemId}
                                </span>
                            </div>
                            <button
                                className="saved-delete-btn"
                                onClick={() => handleRemoveBookmark(bm)}
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
