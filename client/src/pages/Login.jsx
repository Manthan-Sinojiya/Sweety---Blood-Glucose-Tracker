// src/pages/Login.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import PageMeta from '../components/PageMeta';

function friendlyAuthError(err) {
  const msg = err.response?.data?.message || '';
  if (err.response?.status === 401 || /invalid email or password|wrong email or password/i.test(msg)) {
    return 'Wrong email or password.';
  }
  return msg || 'Something went wrong. Please try again.';
}

export default function Login() {
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error,        setError]        = useState('');
  const [loading,      setLoading]      = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <PageMeta title="Log In – Sweety" noindex />
      <div className="auth-split">
        <aside className="auth-brand-panel" aria-label="About Sweety">
          <Logo size={48} showText />
          <p className="auth-brand-tagline">Track your blood sugar easily</p>
          <ul className="auth-brand-benefits">
            <li>🕒 Add up to 4 readings a day</li>
            <li>📊 See daily and monthly reports</li>
            <li>🔒 Your data is private</li>
          </ul>
        </aside>

        <div className="auth-card">
          <div className="auth-mobile-logo">
            <Logo size={36} showText />
          </div>
          <h1 className="auth-title">Log in</h1>

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-form-row">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="auth-form-row">
              <label htmlFor="login-password">Password</label>
              <div className="password-field">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="btn-toggle-pw"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="auth-error-slot" aria-live="polite">
              {error && <div className="form-error form-error-compact" role="alert">{error}</div>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
              {loading ? 'Please wait...' : 'Log In'}
            </button>
          </form>

          <p className="auth-footer">
            New here? <Link to="/register">Create an account</Link>
          </p>
          <p className="auth-back">
            <Link to="/">← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
