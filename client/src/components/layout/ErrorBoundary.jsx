// src/components/layout/ErrorBoundary.jsx
import { Component } from 'react';
import { Link } from 'react-router-dom';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container">
          <div className="card error-boundary-card" role="alert">
            <h1>Something went wrong</h1>
            <p>Please refresh the page or go back to the home page.</p>
            <Link to="/" className="btn btn-primary" onClick={() => this.setState({ hasError: false })}>
              Back to Home
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
