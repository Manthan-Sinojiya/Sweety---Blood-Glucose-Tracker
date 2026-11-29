// src/components/ui/Tabs.jsx
/**
 * Segmented tab bar.
 * @param {{ tabs: Array<{ id: string, label: string }>, activeId: string, onChange: (id: string) => void, ariaLabel?: string, className?: string }} props
 */
export default function Tabs({ tabs, activeId, onChange, ariaLabel = 'Tabs', className = '' }) {
  return (
    <div className={`segmented-tabs ${className}`.trim()} role="tablist" aria-label={ariaLabel}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={activeId === t.id}
          className={`segmented-tab${activeId === t.id ? ' active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
