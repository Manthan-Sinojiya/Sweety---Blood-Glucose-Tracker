// src/pages/Home.jsx
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const BENEFITS = [
  { icon: '🕒', text: 'Add up to 4 readings a day' },
  { icon: '📊', text: 'See daily and monthly reports' },
  { icon: '🔒', text: 'Your data is private' },
];

export default function Home() {
  const { auth } = useAuth();

  if (auth) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="home-page" aria-labelledby="home-title">
      <div className="home-card">
        <div className="home-logo-wrap">
          <Logo size={56} showText={false} />
        </div>
        <h1 id="home-title" className="home-title">Sweety</h1>
        <p className="home-tagline">Track your blood sugar easily</p>

        <div className="home-benefits" role="list">
          {BENEFITS.map((b) => (
            <div key={b.text} className="benefit-card" role="listitem">
              <span className="benefit-icon" aria-hidden="true">{b.icon}</span>
              <span className="benefit-text">{b.text}</span>
            </div>
          ))}
        </div>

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
