// src/components/readings/ReadingRow.jsx
import { SLOT_LABELS } from '../../constants/readings';
import { getGlucoseStatus } from '../../utils/glucose';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export default function ReadingRow({ reading, onEdit, onDelete }) {
  const status = getGlucoseStatus(reading.value);
  return (
    <li className="reading-item">
      <div className="reading-info">
        <span className="reading-slot">{SLOT_LABELS[reading.slot] || reading.slot}</span>
        <div className="reading-value-row">
          <span className={`reading-value level-text-${status.key}`}>
            {reading.value} <small>mg/dl</small>
          </span>
          <Badge value={reading.value} />
        </div>
      </div>
      <div className="reading-actions">
        <Button variant="outline" size="sm" onClick={() => onEdit(reading)}>
          Edit
        </Button>
        <Button variant="danger" size="sm" onClick={() => onDelete(reading.id)}>
          Delete
        </Button>
      </div>
    </li>
  );
}
