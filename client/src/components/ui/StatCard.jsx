// src/components/ui/StatCard.jsx
import Badge from './Badge';
import Card from './Card';

/**
 * Summary metric card with optional unit and glucose status badge.
 */
export default function StatCard({ label, icon, value, unit = 'mg/dl', showBadge = true, decimals }) {
  const hasVal = value !== null && value !== undefined;
  const formatted = hasVal && decimals !== undefined ? Number(value).toFixed(decimals) : value;

  return (
    <Card className="stat-card">
      <span className="stat-label">
        {icon && <span aria-hidden="true">{icon} </span>}
        {label}
      </span>
      <span className="stat-big">
        {hasVal ? `${formatted} ` : '—'}
        {hasVal && unit && <small>{unit}</small>}
      </span>
      {showBadge && <Badge value={value} />}
    </Card>
  );
}
