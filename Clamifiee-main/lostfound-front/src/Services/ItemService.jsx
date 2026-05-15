import apiClient from './axiosConfig';

export const getAllFoundItems = () => {
  return apiClient.get('/lostfound/found');
};

export const claimItem = (itemId) => {
  // Sends a PUT or PATCH request to update the status to 'claimed'
  return apiClient.put(`/lostfound/found/claim/${itemId}`, {});
};