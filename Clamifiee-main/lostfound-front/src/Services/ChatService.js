import axios from './axiosConfig';

export const getChatHistory = (conversationId) =>
    axios.get(`/lostfound/conversations/${conversationId}/history`);

export const getAllUsernames = () =>
    axios.get('/lostfound/users/all-usernames');
