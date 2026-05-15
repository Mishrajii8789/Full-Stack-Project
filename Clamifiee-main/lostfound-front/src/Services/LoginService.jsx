import apiClient from './axiosConfig';

const LOGIN_URL = "/lostfound/login";
const REGISTER_URL = "/lostfound/register";
const ROLE_URL = "/lostfound/role";
const USER_URL = "/lostfound/user";
const LOGOUT_URL = "/lostfound/logout";
const STD_URL = "/lostfound/student";
const ME_URL = "/lostfound/me";
export const getUsername = () => localStorage.getItem("username");

// New proper login function using POST
export const loginUser = (username, password) => {
  return apiClient.post(LOGIN_URL, {
    username: username,
    password: password
  });
};

// New user registration function
export const registerNewUser = (user) => {
  return apiClient.post(REGISTER_URL, user);
};

// Deprecated - kept for backward compatibility
export const validateUser = (userId, password) => {
  console.warn('validateUser is deprecated, use loginUser instead');
  return loginUser(userId, password);
};

export const getUserDetails = () => {
  return apiClient.get(LOGIN_URL);
};

export const getUserId = () => {
  return apiClient.get(USER_URL);
};

export const getAllStudents = () => {
  return apiClient.get(STD_URL);
};

export const logoutUser = () => {
  return apiClient.post(LOGOUT_URL, {});
};

export const getRole = () => {
  return apiClient.get(ROLE_URL);
};

export const deleteUser = (username) => {
  return apiClient.delete(`${LOGIN_URL}/${username}`);
};

export const getUser = () => {
  return apiClient.get(ME_URL);
};

export const getUserByUsername = (username) => {
  return apiClient.get(`${LOGIN_URL}/user/${username}`);
};