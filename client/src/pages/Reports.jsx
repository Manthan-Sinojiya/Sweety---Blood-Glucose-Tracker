// src/pages/Reports.jsx
// Three report cards: Daily, Month-to-date, Previous month.
import { useState, useEffect } from 'react';
import api from '../api/api';
import ReportCard from '../components/ReportCard';

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const SLOT_LABELS = {
  morning:          'Morning (fasting)',
  after_breakfast:  'After breakfast',
  after_lunch:      'After lunch',
  after_dinner:     'After dinner',
};

export default function Reports() {
  const [date,    setDate]    = useState(todayLocal());
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    async function fetchReports() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/reports?date=${date}`);
        setReports(data);
      } catch {
        setError('Could not load reports. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchReports();
  }, [date]);

  return (
    <div className="reports-page">
      <div className="reports-header">
        <h2>Reports</h2>
        <div className="date-picker-row">
          <label htmlFor="reports-date">Reference date</label>
          <input
            id="reports-date"
            type="date"
            value={date}
            max={todayLocal()}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {loading && <p className="loading-state">Loading reports…</p>}
      {error   && <p className="form-error">{error}</p>}

      {reports && (
        <div className="reports-grid">
          {/* ── Daily ── */}
          <ReportCard title="Daily" report={reports.daily}>
            {reports.daily.readings && reports.daily.readings.length > 0 && (
              <ul className="daily-reading-list">
                {reports.daily.readings.map((r) => (
                  <li key={r.id}>
                    <span>{SLOT_LABELS[r.slot]}</span>
                    <span>{r.value} mg/dl</span>
                  </li>
                ))}
              </ul>
            )}
          </ReportCard>

          {/* ── Month to date ── */}
          <ReportCard title="Month to date" report={reports.monthToDate} />

          {/* ── Previous month ── */}
          <ReportCard title="Previous month" report={reports.previousMonth} />
        </div>
      )}
    </div>
  );
}
