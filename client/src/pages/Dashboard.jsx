// src/pages/Dashboard.jsx
// Main page: date picker + reading form + today's reading list.
import { useState, useEffect, useCallback } from 'react';
import api from '../api/api';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState(todayLocal());
  const [readings,     setReadings]     = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [fetchError,   setFetchError]   = useState('');
  const [editReading,  setEditReading]  = useState(null); // null = add mode

  // ── Fetch readings for the selected date ───────────────────────────────────
  const fetchReadings = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const { data } = await api.get(`/readings?date=${selectedDate}`);
      setReadings(data.readings);
    } catch {
      setFetchError('Could not load readings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchReadings();
    setEditReading(null); // reset edit when date changes
  }, [fetchReadings]);

  // ── Create or update ───────────────────────────────────────────────────────
  async function handleSave(payload, editId) {
    if (editId) {
      await api.put(`/readings/${editId}`, payload);
      setEditReading(null);
    } else {
      await api.post('/readings', payload);
    }
    fetchReadings();
  }

  // ── Delete ─────────────────────────────────────────────────────────────────
  async function handleDelete(id) {
    if (!window.confirm('Delete this reading?')) return;
    try {
      await api.delete(`/readings/${id}`);
      fetchReadings();
    } catch {
      alert('Could not delete reading. Please try again.');
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <div className="date-picker-row">
          <label htmlFor="dashboard-date">Date</label>
          <input
            id="dashboard-date"
            type="date"
            value={selectedDate}
            max={todayLocal()}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="dashboard-columns">
        {/* Left: form */}
        <section className="dashboard-form-section">
          <ReadingForm
            selectedDate={selectedDate}
            onSuccess={handleSave}
            editReading={editReading}
            onCancelEdit={() => setEditReading(null)}
          />
        </section>

        {/* Right: list */}
        <section className="dashboard-list-section">
          <h3>Readings for {selectedDate}</h3>
          {loading && <p className="loading-state">Loading…</p>}
          {fetchError && <p className="form-error">{fetchError}</p>}
          {!loading && (
            <ReadingList
              readings={readings}
              onEdit={(r) => setEditReading(r)}
              onDelete={handleDelete}
            />
          )}
        </section>
      </div>
    </div>
  );
}
