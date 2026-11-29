// src/components/ui/Input.jsx
/**
 * Labelled input field with optional hint text.
 */
export default function Input({ id, label, hint, className = '', rowClassName = 'form-row', ...rest }) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className={rowClassName}>
      {label && <label htmlFor={id}>{label}</label>}
      <input
        id={id}
        className={className}
        aria-describedby={hintId}
        {...rest}
      />
      {hint && (
        <span id={hintId} className="field-hint">
          {hint}
        </span>
      )}
    </div>
  );
}
