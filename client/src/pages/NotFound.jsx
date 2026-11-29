// src/pages/NotFound.jsx
import { Link } from 'react-router-dom';
import PageMeta from '../components/layout/PageMeta';
import Card from '../components/ui/Card';

export default function NotFound() {
  return (
    <div className="container">
      <PageMeta title="Page not found – Sweety" noindex />
      <Card className="not-found-card">
        <h1>404 – Page not found</h1>
        <p>The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </Card>
    </div>
  );
}
