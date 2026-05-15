import { useEffect, useRef, useState, useCallback } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import { getMyNotifications, getUnreadCount, markRead, markAllRead } from '../../Services/NotificationService';
import { WS_URL } from '../../config';

export default function useNotifications(username) {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const stompRef = useRef(null);

    // Initial load
    useEffect(() => {
        if (!username) return;
        getMyNotifications().then(r => setNotifications(r.data)).catch(() => {});
        getUnreadCount().then(r => setUnreadCount(r.data.count)).catch(() => {});
    }, [username]);

    // WebSocket subscription
    useEffect(() => {
        if (!username) return;

        const client = new Client({
            webSocketFactory: () => new SockJS(WS_URL),
            reconnectDelay: 5000,
            onConnect: () => {
                client.subscribe(`/topic/notifications.${username}`, (msg) => {
                    const notif = JSON.parse(msg.body);
                    setNotifications(prev => [notif, ...prev]);
                    setUnreadCount(prev => prev + 1);
                });
            },
        });

        client.activate();
        stompRef.current = client;

        return () => { client.deactivate(); };
    }, [username]);

    const handleMarkRead = useCallback(async (id) => {
        await markRead(id);
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
    }, []);

    const handleMarkAllRead = useCallback(async () => {
        await markAllRead();
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
    }, []);

    return { notifications, unreadCount, markRead: handleMarkRead, markAllRead: handleMarkAllRead };
}
