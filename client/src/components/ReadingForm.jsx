// src/components/ReadingForm.jsx
import { useState, useEffect } from 'react';

export const SLOT_OPTIONS = [
  { value: 'morning',         label: 'Morning (fasting)', icon: '🌅' },
  { value: 'after_breakfast', label: 'After breakfast',   icon: '🍳' },
  { value: 'after_lunch',     label: 'After lunch',       icon: '🍛' },
  { value: 'after_dinner',    label: 'After dinner',      icon: '🍽️' },
];

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function ReadingForm({
  selectedDate,
  onDateChange,
  filledSlots = [],
  onSuccess,
  editReading,
  onCancelEdit,
}) {
  const [date,    setDate]    = useState(selectedDate || todayLocal());
  const [slot,    setSlot]    = useState('morning');
  const [value,   setValue]   = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editReading) {
      setDate(editReading.reading_date);
      setSlot(editReading.slot);
      setValue(String(editReading.value));
    } else {
      setDate(selectedDate || todayLocal());
      const firstOpen = SLOT_OPTIONS.find((o) => !filledSlots.includes(o.value));
      setSlot(firstOpen ? firstOpen.value : 'morning');
      setValue('');
    }
    setError('');
  }, [editReading, selectedDate, filledSlots]);

  function handleDateChange(e) {
    const nextDate = e.target.value;
    setDate(nextDate);
    if (onDateChange) onDateChange(nextDate);
  }

  function validate() {
    if (value === '' || value === undefined || value === null) {
      return 'Please enter a glucose value.';
    }
    const num = Number(value);
    if (!Number.isInteger(num) || num < 40 || num > 600) {
      return 'Value must be between 40 and 600 mg/dl.';
    }
    if (date > todayLocal()) {
      return 'Date cannot be in the future.';
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErr = validate();
    if (clientErr) {
      setError(clientErr);
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onSuccess({ date, slot, value: Number(value) }, editReading?.id);
      if (!editReading) {
        setValue('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="reading-form card" onSubmit={handleSubmit} noValidate>
      <h2 className="card-title">
        {editReading ? 'Edit reading' : "Add today's reading"}
      </h2>

      <div className="form-row">
        <label htmlFor="reading-date">Date</label>
        <input
          id="reading-date"
          type="date"
          value={date}
          max={todayLocal()}
          onChange={handleDateChange}
          required
        />
      </div>

      <div className="form-row">
        <span className="field-label" id="slot-group-label">Time of day</span>
        <div className="slot-grid" role="group" aria-labelledby="slot-group-label">
          {SLOT_OPTIONS.map((o) => {
            const isFilled = filledSlots.includes(o.value) && editReading?.slot !== o.value;
            const isSelected = slot === o.value;
            return (
              <button
                key={o.value}
                type="button"
                className={`slot-btn${isSelected ? ' selected' : ''}${isFilled ? ' filled' : ''}`}
                onClick={() => setSlot(o.value)}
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

      <div className="form-row">
        <label htmlFor="reading-value">Blood sugar (mg/dl)</label>
        <input
          id="reading-value"
          type="number"
          inputMode="numeric"
          min="40"
          max="600"
          className="input-big"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. 110"
          aria-describedby="reading-value-hint"
          required
        />
        <span id="reading-value-hint" className="field-hint">
          Normal range: 70–140
        </span>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-save btn-lg btn-block" disabled={loading}>
          {loading ? 'Please wait...' : editReading ? 'Update Reading' : 'Save Reading'}
        </button>
        {editReading && (
          <button type="button" className="btn btn-outline btn-lg btn-block" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="form-error form-error-below" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}
