import axios from './axiosConfig';

export const getMatchSuggestionsForLost = (lostItemId, limit = 5) =>
    axios.get(`/lostfound/match/suggestions/lost/${lostItemId}?limit=${limit}`);

export const getMatchSuggestionsForFound = (foundItemId, limit = 5) =>
    axios.get(`/lostfound/match/suggestions/found/${foundItemId}?limit=${limit}`);

export const confirmMatch = (lostItemId, foundItemId) =>
    axios.post('/lostfound/match/confirm', { lostItemId, foundItemId });

export const dismissMatch = (lostItemId, foundItemId) =>
    axios.post('/lostfound/match/dismiss', { lostItemId, foundItemId });

export const rerunMatchingForLost = (lostItemId) =>
    axios.post(`/lostfound/match/run/lost/${lostItemId}`);
