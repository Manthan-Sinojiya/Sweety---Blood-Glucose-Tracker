// src/components/ui/Button.jsx
/**
 * Reusable accessible button with variant and size presets.
 * @param {{ variant?: 'primary'|'save'|'outline'|'danger', size?: 'sm'|'md'|'lg', block?: boolean, className?: string }} props
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size !== 'md' ? `btn-${size}` : '',
    block ? 'btn-block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
