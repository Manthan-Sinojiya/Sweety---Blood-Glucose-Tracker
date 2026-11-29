// src/components/ReadingForm.jsx
// Form to add or edit a blood glucose reading.
import { useState, useEffect } from 'react';

const SLOT_OPTIONS = [
  { value: 'morning',         label: 'Morning (fasting)' },
  { value: 'after_breakfast', label: 'After breakfast' },
  { value: 'after_lunch',     label: 'After lunch' },
  { value: 'after_dinner',    label: 'After dinner' },
];

/** Returns today's date as "YYYY-MM-DD" in local time. */
function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function ReadingForm({ selectedDate, onSuccess, editReading, onCancelEdit }) {
  const [date,  setDate]  = useState(selectedDate || todayLocal());
  const [slot,  setSlot]  = useState('morning');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // When editing, pre-fill the form
  useEffect(() => {
    if (editReading) {
      setDate(editReading.reading_date);
      setSlot(editReading.slot);
      setValue(String(editReading.value));
    } else {
      setDate(selectedDate || todayLocal());
      setSlot('morning');
      setValue('');
    }
    setError('');
  }, [editReading, selectedDate]);

  // ── Client-side validation (mirrors server rules) ─────────────────────────
  function validate() {
    if (value === '' || value === undefined) return 'Please enter a glucose value.';
    const num = Number(value);
    if (!Number.isInteger(num) || num < 40 || num > 600) return 'Value must be between 40 and 600 mg/dl.';
    if (date > todayLocal()) return 'Date cannot be in the future.';
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const clientErr = validate();
    if (clientErr) { setError(clientErr); return; }

    setLoading(true);
    setError('');
    try {
      await onSuccess({ date, slot, value: Number(value) }, editReading?.id);
      // Reset form on success (unless editing – parent handles that)
      if (!editReading) {
        setValue('');
        setSlot('morning');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="reading-form" onSubmit={handleSubmit} noValidate>
      <h3>{editReading ? 'Edit Reading' : 'Add Reading'}</h3>

      <div className="form-row">
        <label htmlFor="reading-date">Date</label>
        <input
          id="reading-date"
          type="date"
          value={date}
          max={todayLocal()}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className="form-row">
        <label htmlFor="reading-slot">Slot</label>
        <select
          id="reading-slot"
          value={slot}
          onChange={(e) => setSlot(e.target.value)}
        >
          {SLOT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="reading-value">Glucose (mg/dl)</label>
        <input
          id="reading-value"
          type="number"
          min="40"
          max="600"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. 95"
          required
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving…' : editReading ? 'Update' : 'Add Reading'}
        </button>
        {editReading && (
          <button type="button" className="btn btn-outline" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
