// src/pages/Register.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import PageMeta from '../components/PageMeta';

export default function Register() {
  const [name,         setName]         = useState('');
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

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be 8+ chars with a letter and a number.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, password });
      const { data } = await api.post('/auth/login', { email, password });
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <PageMeta title="Create Account – Sweety" noindex />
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
          <h1 className="auth-title">Create account</h1>

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-form-row">
              <label htmlFor="register-name">Name</label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>

            <div className="auth-form-row">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="auth-form-row">
              <label htmlFor="register-password">Password (8+ chars, letter &amp; number)</label>
              <div className="password-field">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose a password"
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
              {loading ? 'Please wait...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
          <p className="auth-back">
            <Link to="/">← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
