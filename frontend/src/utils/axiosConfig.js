
// src/utils/axiosConfig.js
import axios from "axios";

// Use Vite proxy for all API requests
axios.defaults.baseURL = window.location.origin;

// Add token to requests
axios.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem("adminToken");
    const mrToken = localStorage.getItem("mrToken");

    const token = mrToken || adminToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Handle 401 responses
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminData");
      localStorage.removeItem("mrToken");
      localStorage.removeItem("mrData");
      window.location.href = "/";
    }

    return Promise.reject(error);
  },
);

export default axios;
