// src/components/ui/Toast.jsx
/**
 * Accessible status toast banner.
 */
export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="toast-success" role="status" aria-live="polite">
      {message}
    </div>
  );
}
