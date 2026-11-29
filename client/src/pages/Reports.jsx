// src/pages/Reports.jsx
// Three easy-to-read report cards: Today, This month so far, Last month.
import { useState, useEffect } from 'react';
import api from '../api/api';
import ReportCard from '../components/ReportCard';
import { getReadingLevel } from '../components/ReadingList';

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const SLOT_LABELS = {
  morning:          '🌅 Morning (fasting)',
  after_breakfast:  '🍳 After breakfast',
  after_lunch:      '🍛 After lunch',
  after_dinner:     '🍽️ After dinner',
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
        setError('Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchReports();
  }, [date]);

  return (
    <div className="reports-page">
      <div className="reports-header">
        <h1>Reports</h1>
        <div className="date-picker-row">
          <label htmlFor="reports-date">Date</label>
          <input
            id="reports-date"
            type="date"
            value={date}
            max={todayLocal()}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {loading && <div className="spinner-row"><span className="spinner" aria-hidden="true" /> Loading...</div>}
      {error   && <div className="form-error" role="alert">{error}</div>}

      {!loading && reports && (
        <div className="reports-grid">
          <ReportCard title="Today" report={reports.daily}>
            {reports.daily.readings && reports.daily.readings.length > 0 && (
              <ul className="daily-reading-list">
                {reports.daily.readings.map((r) => {
                  const level = getReadingLevel(r.value);
                  return (
                    <li key={r.id}>
                      <span>{SLOT_LABELS[r.slot] || r.slot}</span>
                      <span className={`level-text-${level.key}`}>
                        <strong>{r.value} mg/dl</strong> ({level.label})
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </ReportCard>

          <ReportCard title="This month so far" report={reports.monthToDate} />

          <ReportCard title="Last month" report={reports.previousMonth} />
        </div>
      )}
    </div>
  );
}
