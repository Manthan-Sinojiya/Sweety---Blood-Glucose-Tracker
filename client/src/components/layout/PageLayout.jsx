// src/components/layout/PageLayout.jsx
// App-style layout for authenticated pages: top bar, desktop left sidebar, mobile bottom tab bar.
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Logo from '../ui/Logo';

export default function PageLayout({ activeTab = 'overview', children }) {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="app-topbar-left">
          <Link to="/dashboard" className="navbar-brand" aria-label="Sweety Dashboard">
            <Logo size={30} showText />
          </Link>
          <span className="app-greeting">Hello, {auth?.user?.name} 👋</span>
        </div>
        <button type="button" className="btn btn-sm btn-outline" onClick={handleLogout}>
          Log out
        </button>
      </header>

      <div className="app-body">
        <aside className="app-sidebar" aria-label="App navigation">
          <Link
            to="/dashboard#overview"
            className={`sidebar-link${activeTab === 'overview' ? ' active' : ''}`}
          >
            <span aria-hidden="true">🏠</span>
            <span>Overview</span>
          </Link>
          <Link
            to="/dashboard#add-reading"
            className={`sidebar-link${activeTab === 'add' ? ' active' : ''}`}
          >
            <span aria-hidden="true">➕</span>
            <span>Add Reading</span>
          </Link>
          <Link
            to="/reports"
            className={`sidebar-link${activeTab === 'reports' ? ' active' : ''}`}
          >
            <span aria-hidden="true">📊</span>
            <span>Reports</span>
          </Link>
        </aside>

        <main className="app-main">{children}</main>
      </div>

      <nav className="app-bottom-nav" aria-label="Mobile navigation">
        <Link
          to="/dashboard#overview"
          className={`bottom-nav-link${activeTab === 'overview' ? ' active' : ''}`}
        >
          <span aria-hidden="true">🏠</span>
          <span>Overview</span>
        </Link>
        <Link
          to="/dashboard#add-reading"
          className={`bottom-nav-link${activeTab === 'add' ? ' active' : ''}`}
        >
          <span aria-hidden="true">➕</span>
          <span>Add Reading</span>
        </Link>
        <Link
          to="/reports"
          className={`bottom-nav-link${activeTab === 'reports' ? ' active' : ''}`}
        >
          <span aria-hidden="true">📊</span>
          <span>Reports</span>
        </Link>
      </nav>
    </div>
  );
}
