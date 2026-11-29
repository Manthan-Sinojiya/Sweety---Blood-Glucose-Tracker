// src/components/layout/Navbar.jsx
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Logo from '../ui/Logo';

export default function Navbar() {
  const { auth, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isLanding = !auth && pathname === '/';

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/');
  }

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <Link to="/" className="navbar-brand" aria-label="Sweety Home" onClick={() => setMenuOpen(false)}>
          <Logo size={32} showText />
        </Link>

        {isLanding && (
          <button
            type="button"
            className="navbar-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        )}

        <div className={`navbar-links${isLanding && menuOpen ? ' open' : ''}${isLanding ? ' landing-links' : ''}`}>
          {auth ? (
            <>
              <span className="navbar-user">Hello, {auth.user.name}</span>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/reports">Reports</Link>
              <button type="button" onClick={handleLogout} className="btn btn-sm btn-outline">
                Log out
              </button>
            </>
          ) : isLanding ? (
            <>
              <a href="#hero" onClick={() => setMenuOpen(false)}>Home</a>
              <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
              <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
              <div className="navbar-auth-btns">
                <Link to="/login" className="btn btn-sm btn-outline" onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-sm btn-primary" onClick={() => setMenuOpen(false)}>
                  Create Account
                </Link>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
