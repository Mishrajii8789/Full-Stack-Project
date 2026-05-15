import axios from './axiosConfig';

export const getMyNotifications = () =>
    axios.get('/lostfound/notifications');

export const getUnreadCount = () =>
    axios.get('/lostfound/notifications/unread-count');

export const markRead = (id) =>
    axios.put(`/lostfound/notifications/${id}/read`);

export const markAllRead = () =>
    axios.put('/lostfound/notifications/read-all');
