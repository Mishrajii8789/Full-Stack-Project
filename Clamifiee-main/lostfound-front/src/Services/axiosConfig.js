import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:9595';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Accept': 'application/json' },
  withCredentials: true
});

apiClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
}, (error) => Promise.reject(error));

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
