import apiClient from './axiosConfig';

const LOST_URL = '/lostfound/lost';
const ID_URL = '/lostfound/lost-id';
const USR_URL = '/lostfound/lost-user';
const UPLOAD_URL = '/lostfound/upload-image';

export const saveLostItem = (lostItem) => {
    return apiClient.post(LOST_URL, lostItem);
};

export const getAllLostItems = () => {
    return apiClient.get(LOST_URL);
};

export const getLostItemById = (id) => {
    return apiClient.get(`${LOST_URL}/${id}`);
};

export const deleteLostItemById = (id) => {
    return apiClient.delete(`${LOST_URL}/${id}`);
};

export const updateLostItem = (lostItem) => {
    return apiClient.put(LOST_URL, lostItem);
};

export const generateId = () => {
    return apiClient.get(ID_URL);
};

export const getLostItemsByUsername = () => {
    return apiClient.get(USR_URL);
};

// New function for image upload
export const uploadImage = (formData) => {
    console.log('LostItemService - Making upload request to:', UPLOAD_URL);
    console.log('LostItemService - FormData contents:', formData.get('file'));
    return apiClient.post(UPLOAD_URL, formData)
        .then(response => {
            console.log('LostItemService - Upload response:', response);
            return response;
        })
        .catch(error => {
            console.error('LostItemService - Upload error:', error);
            console.error('LostItemService - Error response:', error.response);
            throw error;
        });
};
