// src/components/readings/DatePicker.jsx
import { formatFriendlyDate, todayLocal, shiftDate } from '../../utils/date';
import Button from '../ui/Button';

/**
 * Date picker bar with Previous day, Today, and Next day controls (max = today).
 */
export default function DatePicker({ date, onChange }) {
  const today = todayLocal();
  const isToday = date >= today;

  return (
    <div className="dash-date-bar card">
      <div className="dash-date-title">
        Showing: <strong>{formatFriendlyDate(date)}</strong>
      </div>
      <div className="dash-date-controls">
        <Button
          variant="outline"
          size="sm"
          aria-label="Previous day"
          onClick={() => onChange(shiftDate(date, -1))}
        >
          ‹ Prev
        </Button>
        {!isToday && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onChange(today)}
          >
            Today
          </Button>
        )}
        <input
          id="dashboard-date"
          aria-label="Select date"
          type="date"
          value={date}
          max={today}
          onChange={(e) => onChange(e.target.value)}
        />
        <Button
          variant="outline"
          size="sm"
          aria-label="Next day"
          disabled={isToday}
          onClick={() => onChange(shiftDate(date, 1))}
        >
          Next ›
        </Button>
      </div>
    </div>
  );
}
