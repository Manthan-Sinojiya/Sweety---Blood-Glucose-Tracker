// src/components/readings/ReadingList.jsx
import EmptyState from '../ui/EmptyState';
import ReadingRow from './ReadingRow';

export default function ReadingList({ readings, onEdit, onDelete }) {
  if (!readings || readings.length === 0) {
    return <EmptyState icon="📭" message="No readings yet. Add your first one above." />;
  }

  return (
    <>
      <div className="reading-legend" aria-label="Blood sugar range guide">
        <span className="legend-item">
          <span className="level-dot level-normal" aria-hidden="true" /> 70–140 Normal
        </span>
        <span className="legend-item">
          <span className="level-dot level-caution" aria-hidden="true" /> Under 70 or 141–250 Low / High
        </span>
        <span className="legend-item">
          <span className="level-dot level-very-high" aria-hidden="true" /> Over 250 Very high
        </span>
      </div>

      <ul className="reading-list">
        {readings.map((r) => (
          <ReadingRow key={r.id} reading={r} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>
    </>
  );
}
