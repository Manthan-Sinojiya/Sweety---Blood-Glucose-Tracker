// src/components/ui/EmptyState.jsx
/**
 * Friendly empty-state message with optional icon.
 */
export default function EmptyState({ icon = '📭', message }) {
  return (
    <div className="empty-state-box">
      {icon && <span className="empty-state-icon" aria-hidden="true">{icon}</span>}
      <p className="empty-state">{message}</p>
    </div>
  );
}
