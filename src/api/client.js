import axios from 'axios';
import { API_BASE_URL } from '../config.js';

// Key used to keep the JWT in sessionStorage.
export const TOKEN_KEY = 'cms_token';

// One shared axios instance for the whole app.
// Every request made with "apiClient" starts with the backend URL
// and sends/expects JSON.
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000, // give up after 15 seconds instead of waiting forever
});

// REQUEST interceptor: runs before every request leaves the browser.
// If we have a token, attach it as "Authorization: Bearer <token>"
// (this is the "bearerAuth" scheme defined in the Swagger docs).
apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// RESPONSE interceptor: runs when any response comes back.
// The backend answers 401 (missing token) or 403 (invalid / expired token).
// In both cases the session is no longer valid, so we clear it and
// send the user back to the login page.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLoginRequest = error.config?.url?.includes('/api/auth/login');

    // A wrong password on the login form is also a 401,
    // but that must show an inline error, not redirect.
    if ((status === 401 || status === 403) && !isLoginRequest) {
      sessionStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

// Turn any axios error into a short message we can show on screen.
// The backend uses "errorMessage" on some endpoints and "message" on others.
export function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.errorMessage) return data.errorMessage;
  if (data?.message) return data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond.';
  if (!error.response) return 'Cannot reach the server. Check your internet connection.';
  return 'Something went wrong. Please try again.';
}

export default apiClient;
