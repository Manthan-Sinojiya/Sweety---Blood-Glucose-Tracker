// src/components/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function Navbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="navbar-brand" aria-label="Sweety Home">
        <Logo size={32} showText />
      </Link>

      <div className="navbar-links">
        {auth ? (
          <>
            <span className="navbar-user">Hello, {auth.user.name}</span>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/reports">Reports</Link>
            <button type="button" onClick={handleLogout} className="btn btn-sm btn-outline">
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
