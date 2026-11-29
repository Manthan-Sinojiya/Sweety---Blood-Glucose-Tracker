// src/components/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">🍬 Sweety</Link>

      <div className="navbar-links">
        {auth ? (
          <>
            <span className="navbar-user">Hi, {auth.user.name}</span>
            <Link to="/">Dashboard</Link>
            <Link to="/reports">Reports</Link>
            <button onClick={handleLogout} className="btn btn-sm btn-outline">Logout</button>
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
