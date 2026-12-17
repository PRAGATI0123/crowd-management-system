import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';
import Logo from '../components/Logo.jsx';

// Brief 5.1 - Login screen "Welcome to the Crowd Management System"
//   - Email / login ID input
//   - Password input with masked text and visibility toggle
//   - Successful authentication redirects user to dashboard
//       (handled by GuestRoute: once logged in, it redirects automatically)
//   - Failed authentication displays inline error
function LoginPage() {
  const { login } = useAuth();

  // Controlled inputs: React state is the single source of truth for each field.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    // Stop the browser's default form submit, which would reload the page.
    event.preventDefault();
    setError('');

    // Simple check before calling the API.
    if (!email.trim() || !password) {
      setError('Please enter your login ID and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      // Success: AuthContext now has a token, so GuestRoute sends us to the dashboard.
    } catch (err) {
      // Failure: show the server's message (e.g. "Invalid credentials") under the form.
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-intro">
        <h1 className="login-welcome">
          Welcome to the
          <br />
          Crowd Management System
        </h1>
        <p className="login-subtitle">
          Live occupancy, footfall and alerts for every site, in one place.
        </p>
      </div>

      <div className="login-card">
        <div className="login-card-header">
          <Logo />
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="email">
              Log In <span className="required">*</span>
            </label>
            <input
              id="email"
              type="text"
              autoComplete="username"
              placeholder="Email or login ID"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              disabled={isSubmitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">
              Password <span className="required">*</span>
            </label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(error)}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}

// Small inline icons for the password toggle.
function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export default LoginPage;
