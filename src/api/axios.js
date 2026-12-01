import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASEURL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pingup-token");
  if (token && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthAttempt =
      url.includes("/api/auth/login") || url.includes("/api/auth/register");

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem("pingup-token");
      window.dispatchEvent(new Event("pingup:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default api;
