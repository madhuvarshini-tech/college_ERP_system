import axios from 'axios';
import { API_CONFIG } from './config';

// Pre-configured Axios client for Django REST Framework integration (JWT Bearer auth).
// Never connects React directly to MySQL; all persistence flows through DRF HTTP endpoints.

const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem(API_CONFIG.TOKEN_STORAGE_KEY) ||
      sessionStorage.getItem(API_CONFIG.TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !API_CONFIG.USE_MOCK_API
    ) {
      originalRequest._retry = true;
      const refresh =
        localStorage.getItem(API_CONFIG.REFRESH_STORAGE_KEY) ||
        sessionStorage.getItem(API_CONFIG.REFRESH_STORAGE_KEY);
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_CONFIG.BASE_URL}/auth/token/refresh/`, {
            refresh,
          });
          const store = localStorage.getItem(API_CONFIG.REFRESH_STORAGE_KEY)
            ? localStorage
            : sessionStorage;
          store.setItem(API_CONFIG.TOKEN_STORAGE_KEY, data.access);
          originalRequest.headers.Authorization = `Bearer ${data.access}`;
          return apiClient(originalRequest);
        } catch {
          localStorage.removeItem(API_CONFIG.TOKEN_STORAGE_KEY);
          localStorage.removeItem(API_CONFIG.REFRESH_STORAGE_KEY);
          localStorage.removeItem(API_CONFIG.USER_STORAGE_KEY);
          sessionStorage.removeItem(API_CONFIG.TOKEN_STORAGE_KEY);
          sessionStorage.removeItem(API_CONFIG.REFRESH_STORAGE_KEY);
          sessionStorage.removeItem(API_CONFIG.USER_STORAGE_KEY);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
