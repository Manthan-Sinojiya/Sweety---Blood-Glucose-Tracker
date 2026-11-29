// src/components/readings/SlotPicker.jsx
import { SLOT_OPTIONS } from '../../constants/readings';

/**
 * 4 large tappable slot buttons. Already-filled slots appear greyed out with a tick.
 */
export default function SlotPicker({ value, onChange, filledSlots = [], editingSlot = null }) {
  return (
    <div className="form-row">
      <span className="field-label" id="slot-group-label">Time of day</span>
      <div className="slot-grid" role="group" aria-labelledby="slot-group-label">
        {SLOT_OPTIONS.map((o) => {
          const isFilled = filledSlots.includes(o.value) && editingSlot !== o.value;
          const isSelected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              className={`slot-btn${isSelected ? ' selected' : ''}${isFilled ? ' filled' : ''}`}
              onClick={() => onChange(o.value)}
              disabled={isFilled}
              aria-pressed={isSelected}
            >
              <span className="slot-btn-icon" aria-hidden="true">{o.icon}</span>
              <span className="slot-btn-text">{o.label}</span>
              {isFilled && <span className="slot-btn-tick" aria-label="already added">✓</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
