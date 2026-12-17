import apiClient from './client.js';

// POST /api/auth/login
// Body:     { email, password }
// Success:  200 { token: "<JWT>" }
// Failure:  401 { errorMessage: "Invalid credentials" }
export async function loginRequest(email, password) {
  const response = await apiClient.post('/api/auth/login', { email, password });
  return response.data.token;
}
