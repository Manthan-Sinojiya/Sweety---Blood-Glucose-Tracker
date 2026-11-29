// src/components/ReadingList.jsx
// Displays readings for a day with Edit and Delete buttons.

const SLOT_LABELS = {
  morning:          'Morning (fasting)',
  after_breakfast:  'After breakfast',
  after_lunch:      'After lunch',
  after_dinner:     'After dinner',
};

export default function ReadingList({ readings, onEdit, onDelete }) {
  if (!readings || readings.length === 0) {
    return <p className="empty-state">No readings recorded for this day yet.</p>;
  }

  return (
    <ul className="reading-list">
      {readings.map((r) => (
        <li key={r.id} className="reading-item">
          <div className="reading-info">
            <span className="reading-slot">{SLOT_LABELS[r.slot]}</span>
            <span className="reading-value">{r.value} <small>mg/dl</small></span>
          </div>
          <div className="reading-actions">
            <button className="btn btn-sm btn-outline" onClick={() => onEdit(r)}>Edit</button>
            <button className="btn btn-sm btn-danger"  onClick={() => onDelete(r.id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
