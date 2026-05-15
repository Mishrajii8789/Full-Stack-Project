import axios from './axiosConfig';

export const submitClaim = (payload) =>
    axios.post('/lostfound/claims', payload);

export const uploadProof = (claimId, file, proofType) => {
    const form = new FormData();
    form.append('file', file);
    form.append('proofType', proofType);
    return axios.post(`/lostfound/claims/${claimId}/proof`, form, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};

export const getMyClaims = () =>
    axios.get('/lostfound/claims/my');

export const getPendingAdminRequests = () =>
    axios.get('/lostfound/admin/approval-requests');

export const approveAdminRequest = (id) =>
    axios.put(`/lostfound/admin/approval-requests/${id}/approve`);

export const rejectAdminRequest = (id, reason) =>
    axios.put(`/lostfound/admin/approval-requests/${id}/reject`, { reason });

export const getClaimById = (claimId) =>
    axios.get(`/lostfound/claims/${claimId}`);

export const getClaimsForItem = (foundItemId) =>
    axios.get(`/lostfound/claims/item/${foundItemId}`);

export const getPendingClaims = () =>
    axios.get('/lostfound/claims/pending');

export const approveClaim = (claimId, adminNote) =>
    axios.put(`/lostfound/claims/${claimId}/approve`, { adminNote });

export const rejectClaim = (claimId, adminNote) =>
    axios.put(`/lostfound/claims/${claimId}/reject`, { adminNote });

export const withdrawClaim = (claimId) =>
    axios.put(`/lostfound/claims/${claimId}/withdraw`);
