// src/components/ReadingList.jsx
// Displays readings for a day with colour-coded status, legend, Edit and Delete.

const SLOT_LABELS = {
  morning:          '🌅 Morning (fasting)',
  after_breakfast:  '🍳 After breakfast',
  after_lunch:      '🍛 After lunch',
  after_dinner:     '🍽️ After dinner',
};

export function getReadingLevel(value) {
  if (value > 250) return { key: 'very-high', label: 'Very high' };
  if (value < 70)  return { key: 'caution',   label: 'Low' };
  if (value > 140) return { key: 'caution',   label: 'High' };
  return { key: 'normal', label: 'Normal' };
}

export default function ReadingList({ readings, onEdit, onDelete }) {
  if (!readings || readings.length === 0) {
    return <p className="empty-state">No readings yet. Add your first one above.</p>;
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
        {readings.map((r) => {
          const level = getReadingLevel(r.value);
          return (
            <li key={r.id} className="reading-item">
              <div className="reading-info">
                <span className="reading-slot">{SLOT_LABELS[r.slot] || r.slot}</span>
                <div className="reading-value-row">
                  <span className={`reading-value level-text-${level.key}`}>
                    {r.value} <small>mg/dl</small>
                  </span>
                  <span className={`level-badge level-badge-${level.key}`}>
                    {level.label}
                  </span>
                </div>
              </div>
              <div className="reading-actions">
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={() => onEdit(r)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => onDelete(r.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
