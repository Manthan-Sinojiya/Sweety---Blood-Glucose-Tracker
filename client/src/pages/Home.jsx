// src/pages/Home.jsx
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { auth } = useAuth();

  // Logged-in users go straight to their dashboard
  if (auth) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="home-page">
      <div className="home-card">
        <div className="home-logo" aria-hidden="true">💧</div>
        <h1 className="home-title">Sweety</h1>
        <p className="home-tagline">Track your blood sugar easily</p>

        <ul className="home-benefits">
          <li>
            <span className="benefit-icon" aria-hidden="true">🕒</span>
            <span>Add up to 4 readings a day</span>
          </li>
          <li>
            <span className="benefit-icon" aria-hidden="true">📊</span>
            <span>See daily and monthly reports</span>
          </li>
          <li>
            <span className="benefit-icon" aria-hidden="true">🔒</span>
            <span>Your data is private</span>
          </li>
        </ul>

        <div className="home-actions">
          <Link to="/login" className="btn btn-primary btn-lg">
            Login
          </Link>
          <Link to="/register" className="btn btn-outline btn-lg">
            Create Account
          </Link>
        </div>
      </div>
    </section>
  );
}
