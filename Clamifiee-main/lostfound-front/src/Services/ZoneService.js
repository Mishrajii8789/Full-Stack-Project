import axios from './axiosConfig';

export const getAllZones = () =>
    axios.get('/lostfound/zones');
