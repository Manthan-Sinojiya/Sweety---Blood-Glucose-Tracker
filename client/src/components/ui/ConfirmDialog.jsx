// src/components/ui/ConfirmDialog.jsx
import Button from './Button';

/**
 * Accessible confirmation modal dialog (replaces window.confirm).
 */
export default function ConfirmDialog({
  open,
  title = 'Confirm',
  message = 'Are you sure?',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="modal-card card">
        <h2 id="confirm-dialog-title" className="card-title">{title}</h2>
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          <Button variant="outline" size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
