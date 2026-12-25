// Environment-driven API mode toggle.
// When connecting to Django REST Framework, set VITE_USE_MOCK_API=false in .env
// and point VITE_API_BASE_URL to your DRF server (e.g. http://127.0.0.1:8000/api/v1).

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1',
  USE_MOCK_API: String(import.meta.env.VITE_USE_MOCK_API ?? 'true').toLowerCase() !== 'false',
  REQUEST_TIMEOUT_MS: 12000,
  TOKEN_STORAGE_KEY: 'campuscore_auth_token',
  REFRESH_STORAGE_KEY: 'campuscore_refresh_token',
  USER_STORAGE_KEY: 'campuscore_auth_user',
  DB_STORAGE_KEY: 'campuscore_mock_db_v1',
};
