// src/pages/Reports.jsx
import { useState, useEffect } from 'react';
import api from '../api/api';
import AppShell from '../components/AppShell';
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

const TABS = [
  { id: 'daily', label: 'Daily' },
  { id: 'monthToDate', label: 'Month to date' },
  { id: 'previousMonth', label: 'Last month' },
];

export default function Reports() {
  const [date,      setDate]      = useState(todayLocal());
  const [activeTab, setActiveTab] = useState('daily');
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
      <div className="reports-page">
        <div className="reports-header card">
          <div>
            <h1>Reports</h1>
            <p className="reports-sub">Clear summaries of your blood sugar readings</p>
          </div>
          <div className="reports-actions">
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
            <button
              type="button"
              className="btn btn-sm btn-outline no-print"
              onClick={() => window.print()}
            >
              🖨️ Print / Save as PDF
            </button>
          </div>
        </div>

        <div className="segmented-tabs no-print" role="tablist" aria-label="Report period">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`segmented-tab${activeTab === t.id ? ' active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && <div className="spinner-row"><span className="spinner" aria-hidden="true" /> Loading...</div>}
        {error   && <div className="form-error" role="alert">{error}</div>}

        {!loading && reports && (
          <div className="report-panel">
            {activeTab === 'daily' && (
              <ReportCard title={dailyTitle} report={reports.daily} showRange={false}>
                {reports.daily.readings && reports.daily.readings.length > 0 && (
                  <div className="daily-table-wrap">
                    <table className="daily-table">
                      <thead>
                        <tr>
                          <th>Time of day</th>
                          <th>Value</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports.daily.readings.map((r) => {
                          const level = getReadingLevel(r.value);
                          return (
                            <tr key={r.id}>
                              <td>{SLOT_LABELS[r.slot] || r.slot}</td>
                              <td><strong>{r.value} mg/dl</strong></td>
                              <td>
                                <span className={`level-badge level-badge-${level.key}`}>{level.label}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </ReportCard>
            )}

            {activeTab === 'monthToDate' && (
              <ReportCard title="Month to date" report={reports.monthToDate} />
            )}

            {activeTab === 'previousMonth' && (
              <ReportCard title="Last month" report={reports.previousMonth} />
            )}
          </div>
        )}

        {!loading && !error && (
          <MonthlyChart month={month} data={chartData} />
        )}
      </div>
    </AppShell>
  );
}
