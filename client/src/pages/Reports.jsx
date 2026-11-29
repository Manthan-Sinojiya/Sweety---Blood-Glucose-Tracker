// src/pages/Reports.jsx
import { useState, useEffect } from 'react';
import api from '../api/api';
import AppShell from '../components/AppShell';
import PageMeta from '../components/PageMeta';
import ReportCard from '../components/ReportCard';
import MonthlyChart from '../components/MonthlyChart';
import { getReadingLevel } from '../components/ReadingList';
import { todayLocal, getDailyTitle } from '../helpers/dateLabels';

const SLOT_LABELS = {
  morning:          '🌅 Morning (fasting)',
  after_breakfast:  '🍳 After breakfast',
  after_lunch:      '🍛 After lunch',
  after_dinner:     '🍽️ After dinner',
};

export default function Reports() {
  const [date,      setDate]      = useState(todayLocal());
  const [reports,   setReports]   = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');

  const month = date.slice(0, 7);

  useEffect(() => {
    async function fetchReports() {
      setLoading(true);
      setError('');
      try {
        const [reportsRes, chartRes] = await Promise.all([
          api.get(`/reports?date=${date}`),
          api.get(`/readings/chart?month=${month}`),
        ]);
        setReports(reportsRes.data);
        setChartData(chartRes.data.data || []);
      } catch {
        setError('Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchReports();
  }, [date, month]);

  const dailyTitle = reports?.daily ? getDailyTitle(reports.daily.from, todayLocal()) : '';

  return (
    <AppShell activeTab="reports">
      <PageMeta title="Reports – Sweety" noindex />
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
          <ReportCard title={dailyTitle} report={reports.daily} showRange={false}>
            {reports.daily.readings && reports.daily.readings.length > 0 && (
              <ul className="daily-reading-list">
                {reports.daily.readings.map((r) => {
                  const level = getReadingLevel(r.value);
                  return (
                    <li key={r.id} className="daily-reading-row">
                      <span className="daily-reading-slot">{SLOT_LABELS[r.slot] || r.slot}</span>
                      <span className="daily-reading-right">
                        <strong className={`level-text-${level.key}`}>{r.value} mg/dl</strong>
                        <span className={`level-badge level-badge-${level.key}`}>{level.label}</span>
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

      {!loading && !error && (
        <MonthlyChart month={month} data={chartData} />
      )}
    </div>
    </AppShell>
  );
}
