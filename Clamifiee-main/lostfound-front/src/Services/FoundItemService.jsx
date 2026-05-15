import apiClient from './axiosConfig';

const FOUND_URL='/lostfound/found';
const ID_URL = "/lostfound/found-id";
const USR_URL = "/lostfound/found-user";

export const saveFoundItem=(foundItem)=> {
    return apiClient.post(FOUND_URL, foundItem);
};

export const getAllFoundItems= ()=> {
    return apiClient.get(FOUND_URL);
};

export const getFoundItemById=(id)=> {
    return apiClient.get(`${FOUND_URL}/${id}`);
};

export const deleteFoundItemById=(id)=> {
    return apiClient.delete(`${FOUND_URL}/${id}`);
};

export const updateFoundItem = (foundItem) => {
    return apiClient.put(FOUND_URL, foundItem);
};

export const generateId = () => {
    return apiClient.get(ID_URL);
};

export const getFoundItemsByUsername = (username) => {
    return apiClient.get(USR_URL);
};

export const getFoundItemsByLostItem=(id)=>{
    return apiClient.get(`${ID_URL}/${id}`);
};

export const getMatchingFoundItems=(id)=>{
    return apiClient.get(`/lostfound/found-match/${id}`);
};

export const claimFoundItem = (id) => {
  return apiClient.put(`/lostfound/found/claim/${id}`, {});
};