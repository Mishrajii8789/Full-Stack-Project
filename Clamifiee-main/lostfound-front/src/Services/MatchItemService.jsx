import apiClient from './axiosConfig';

export const saveMatchItem = (matchItem) => {
  return apiClient.post('/lostfound/match', matchItem);
};

export const getAllMatchedItems = () => {
  return apiClient.get('/lostfound/match');
};