import axios from "axios";
import { BASE_URL } from "./apiPaths";
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60 seconds
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});
// Request interceptor: attach token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
// Response interceptor: handle errors gracefully
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with a status
      const { status, data } = error.response;
      switch (status) {
        case 401:
          console.error("Unauthorized. Redirecting to login...");
          // Optional: clear token
          localStorage.removeItem("token");
          window.location.href = "/"; 
          break;
        case 403:
          console.warn("Forbidden: You don’t have permission.");
          break;
        case 404:
          console.warn("Resource not found:", data?.message || "Check the URL.");
          break;
        case 500:
          console.error("Server error:", data?.message || "Please try again later.");
          break;
        default:
          console.warn(`HTTP ${status}:`, data?.message || "Unexpected error.");
      }
    } else if (error.request) {
      // Request made but no response
      console.error(
        "No response from server. Possible network error or backend not running."
      );
    } else if (error.code === "ECONNABORTED") {
      console.error("Request timeout. Please try again.");
    } else {
      console.error("Unexpected Axios error:", error.message);
    }
    return Promise.reject(error);
  }
);
export default axiosInstance;