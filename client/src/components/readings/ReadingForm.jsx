// src/components/readings/ReadingForm.jsx
import { useState, useEffect } from 'react';
import {
  SLOT_OPTIONS,
  MIN_VALUE,
  MAX_VALUE,
  VALIDATION_MESSAGES,
} from '../../constants/readings';
import { todayLocal } from '../../utils/date';
import Alert from '../ui/Alert';
import Button from '../ui/Button';
import Input from '../ui/Input';
import SlotPicker from './SlotPicker';

export default function ReadingForm({
  selectedDate,
  onDateChange,
  filledSlots = [],
  onSuccess,
  editReading,
  onCancelEdit,
}) {
  const [date, setDate] = useState(selectedDate || todayLocal());
  const [slot, setSlot] = useState('morning');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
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
      return VALIDATION_MESSAGES.MISSING_VALUE;
    }
    const num = Number(value);
    if (!Number.isInteger(num) || num < MIN_VALUE || num > MAX_VALUE) {
      return VALIDATION_MESSAGES.VALUE_OUT_OF_RANGE;
    }
    if (date > todayLocal()) {
      return VALIDATION_MESSAGES.FUTURE_DATE;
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
      if (!editReading) setValue('');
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

      <Input
        id="reading-date"
        label="Date"
        type="date"
        value={date}
        max={todayLocal()}
        onChange={handleDateChange}
        required
      />

      <SlotPicker
        value={slot}
        onChange={setSlot}
        filledSlots={filledSlots}
        editingSlot={editReading?.slot || null}
      />

      <Input
        id="reading-value"
        label="Blood sugar (mg/dl)"
        type="number"
        inputMode="numeric"
        min={MIN_VALUE}
        max={MAX_VALUE}
        className="input-big"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onWheel={(e) => e.currentTarget.blur()}
        placeholder="e.g. 110"
        hint="Normal range: 70–140"
        required
      />

      <div className="form-actions">
        <Button type="submit" variant="save" size="lg" block disabled={loading}>
          {loading ? 'Please wait...' : editReading ? 'Update Reading' : 'Save Reading'}
        </Button>
        {editReading && (
          <Button type="button" variant="outline" size="lg" block onClick={onCancelEdit}>
            Cancel
          </Button>
        )}
      </div>

      {error && (
        <div className="form-error-below">
          <Alert message={error} />
        </div>
      )}
    </form>
  );
}
