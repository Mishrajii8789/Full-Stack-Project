import axios from './axiosConfig';

export const getMySavedSearches = () =>
    axios.get('/lostfound/saved-searches');

export const saveSearch = (payload) =>
    axios.post('/lostfound/saved-searches', payload);

export const deleteSavedSearch = (id) =>
    axios.delete(`/lostfound/saved-searches/${id}`);

export const getMyBookmarks = () =>
    axios.get('/lostfound/bookmarks');

export const addBookmark = (payload) =>
    axios.post('/lostfound/bookmarks', payload);

export const removeFoundBookmark = (foundItemId) =>
    axios.delete(`/lostfound/bookmarks/found/${foundItemId}`);

export const removeLostBookmark = (lostItemId) =>
    axios.delete(`/lostfound/bookmarks/lost/${lostItemId}`);

export const checkFoundBookmark = (foundItemId) =>
    axios.get(`/lostfound/bookmarks/check/found/${foundItemId}`);
