import React, { useState, useRef, useEffect } from 'react';
import useNotifications from './useNotifications';
import './NotificationBell.css';

const TYPE_ICONS = {
    MATCH_FOUND:    '🔍',
    CLAIM_RECEIVED: '📬',
    CLAIM_APPROVED: '✅',
    CLAIM_REJECTED: '❌',
    STATUS_CHANGED: '🔄',
    ITEM_RETURNED:  '🎉',
};

function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationBell({ username }) {
    const [open, setOpen] = useState(false);
    const panelRef = useRef(null);
    const { notifications, unreadCount, markRead, markAllRead } = useNotifications(username);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <div className="nb-wrapper" ref={panelRef}>
            <button className="nb-bell" onClick={() => setOpen(o => !o)} aria-label="Notifications">
                🔔
                {unreadCount > 0 && (
                    <span className="nb-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
                )}
            </button>

            {open && (
                <div className="nb-panel">
                    <div className="nb-panel-header">
                        <span className="nb-panel-title">Notifications</span>
                        {unreadCount > 0 && (
                            <button className="nb-mark-all" onClick={markAllRead}>
                                Mark all read
                            </button>
                        )}
                    </div>

                    <div className="nb-list">
                        {notifications.length === 0 && (
                            <div className="nb-empty">No notifications yet</div>
                        )}
                        {notifications.map(n => (
                            <div
                                key={n.id}
                                className={`nb-item ${!n.isRead ? 'nb-item--unread' : ''}`}
                                onClick={() => !n.isRead && markRead(n.id)}
                            >
                                <span className="nb-item-icon">{TYPE_ICONS[n.type] || '📢'}</span>
                                <div className="nb-item-body">
                                    <p className="nb-item-msg">{n.message}</p>
                                    <span className="nb-item-time">{timeAgo(n.createdAt)}</span>
                                </div>
                                {!n.isRead && <span className="nb-item-dot" />}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
