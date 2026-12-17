import { createContext, useContext, useState } from 'react';
import { loginRequest } from '../api/authApi.js';
import { TOKEN_KEY } from '../api/client.js';
import { decodeToken, isTokenExpired } from '../utils/jwt.js';

// The "box" that holds login state so any component can read it
// without passing props through every level.
const AuthContext = createContext(null);

// Read a saved token when the app starts (e.g. after a page refresh).
// An expired token is thrown away so the user goes to the login page.
function getSavedToken() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token && !isTokenExpired(token)) return token;
  sessionStorage.removeItem(TOKEN_KEY);
  return null;
}

export function AuthProvider({ children }) {
  // The function form runs getSavedToken only once, on the first render.
  const [token, setToken] = useState(getSavedToken);

  // User details come from inside the JWT: { email, name, role, exp }
  const user = token ? decodeToken(token) : null;

  // Calls the API; throws on wrong credentials so the Login page can show the error.
  async function login(email, password) {
    const newToken = await loginRequest(email, password);
    sessionStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Small helper so components write useAuth() instead of useContext(AuthContext).
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}
