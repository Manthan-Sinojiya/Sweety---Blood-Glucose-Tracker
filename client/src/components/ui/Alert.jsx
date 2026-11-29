// src/components/ui/Alert.jsx
import Button from './Button';

/**
 * Error alert box with optional retry button.
 */
export default function Alert({ message, onRetry, compact = false }) {
  if (!message) return null;
  if (onRetry) {
    return (
      <div className="error-card card" role="alert">
        <p>{message}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  return (
    <div className={`form-error${compact ? ' form-error-compact' : ''}`} role="alert">
      {message}
    </div>
  );
}
