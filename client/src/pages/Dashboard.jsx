// src/pages/Dashboard.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/api';
import AppShell from '../components/AppShell';
import ReadingForm, { SLOT_OPTIONS } from '../components/ReadingForm';
import ReadingList, { getReadingLevel } from '../components/ReadingList';
import MonthlyChart from '../components/MonthlyChart';
import { StatCardSkeleton, ListRowSkeleton, ChartSkeleton } from '../components/Skeleton';
import { formatFriendlyDate, todayLocal, shiftDate } from '../helpers/dateLabels';

function StatBadge({ value }) {
  if (value === null || value === undefined) return null;
  const level = getReadingLevel(Math.round(Number(value)));
  return <span className={`level-badge level-badge-${level.key}`}>{level.label}</span>;
}

export default function Dashboard() {
  const { hash } = useLocation();
  const activeTab = hash === '#add-reading' ? 'add' : 'overview';

  const [selectedDate,   setSelectedDate]   = useState(todayLocal());
  const [readings,       setReadings]       = useState([]);
  const [page,           setPage]           = useState(1);
  const [pagination,     setPagination]     = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [monthStats,     setMonthStats]     = useState(null);
  const [chartData,      setChartData]      = useState([]);
  const [loading,        setLoading]        = useState(false);
  const [fetchError,     setFetchError]     = useState('');
  const [editReading,    setEditReading]    = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const timerRef = useRef(null);
  const today = todayLocal();
  const month = selectedDate.slice(0, 7);

  function showSuccess(msg) {
    setSuccessMessage(msg);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSuccessMessage(''), 3000);
  }

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (hash === '#add-reading') {
      document.getElementById('add-reading')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const [readingsRes, reportsRes, chartRes] = await Promise.all([
        api.get(`/readings?date=${selectedDate}&page=${page}&limit=20`),
        api.get(`/reports?date=${selectedDate}`),
        api.get(`/readings/chart?month=${month}`),
      ]);
      setReadings(readingsRes.data.data || []);
      setPagination(readingsRes.data.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 });
      setMonthStats(reportsRes.data?.monthToDate || null);
      setChartData(chartRes.data?.data || []);
    } catch {
      setFetchError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, page, month]);

  useEffect(() => {
    setPage(1);
    setEditReading(null);
  }, [selectedDate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  async function handleSave(payload, editId) {
    if (editId) {
      await api.put(`/readings/${editId}`, payload);
      setEditReading(null);
      showSuccess('Reading updated ✓');
    } else {
      await api.post('/readings', payload);
      showSuccess('Reading saved ✓');
    }
    fetchDashboardData();
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/readings/${id}`);
      showSuccess('Reading deleted ✓');
      fetchDashboardData();
    } catch {
      setFetchError('Something went wrong. Please try again.');
    }
  }

  const filledSlots = readings.map((r) => r.slot);
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;
  const isToday = selectedDate >= today;

  return (
    <AppShell activeTab={activeTab}>
      <div className="dash-date-bar card">
        <div className="dash-date-title">
          Showing: <strong>{formatFriendlyDate(selectedDate)}</strong>
        </div>
        <div className="dash-date-controls">
          <button
            type="button"
            className="btn btn-sm btn-outline"
            aria-label="Previous day"
            onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
          >
            ‹ Prev
          </button>
          <input
            id="dashboard-date"
            aria-label="Select date"
            type="date"
            value={selectedDate}
            max={today}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm btn-outline"
            aria-label="Next day"
            disabled={isToday}
            onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
          >
            Next ›
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="toast-success" role="status" aria-live="polite">
          {successMessage}
        </div>
      )}

      {fetchError && (
        <div className="error-card card" role="alert">
          <p>{fetchError}</p>
          <button type="button" className="btn btn-sm btn-outline" onClick={fetchDashboardData}>
            Try again
          </button>
        </div>
      )}

      {/* Overview 4 summary stat cards */}
      <section
        id="overview"
        className="overview-grid"
        aria-label="Monthly summary"
        aria-busy={loading}
      >
        {loading ? (
          <>
            <span className="sr-only">Loading…</span>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <div className="stat-card card">
              <span className="stat-label">Latest reading</span>
              <span className="stat-big">
                {latestReading ? `${latestReading.value} ` : '—'}
                {latestReading && <small>mg/dl</small>}
              </span>
              <StatBadge value={latestReading?.value} />
            </div>

            <div className="stat-card card">
              <span className="stat-label">Average (this month)</span>
              <span className="stat-big">
                {monthStats?.average !== null && monthStats?.average !== undefined
                  ? `${Number(monthStats.average).toFixed(1)} `
                  : '—'}
                {monthStats?.average !== null && monthStats?.average !== undefined && <small>mg/dl</small>}
              </span>
              <StatBadge value={monthStats?.average} />
            </div>

            <div className="stat-card card">
              <span className="stat-label">Highest (this month)</span>
              <span className="stat-big">
                {monthStats?.highest !== null && monthStats?.highest !== undefined
                  ? `${monthStats.highest} `
                  : '—'}
                {monthStats?.highest !== null && monthStats?.highest !== undefined && <small>mg/dl</small>}
              </span>
              <StatBadge value={monthStats?.highest} />
            </div>

            <div className="stat-card card">
              <span className="stat-label">Lowest (this month)</span>
              <span className="stat-big">
                {monthStats?.lowest !== null && monthStats?.lowest !== undefined
                  ? `${monthStats.lowest} `
                  : '—'}
                {monthStats?.lowest !== null && monthStats?.lowest !== undefined && <small>mg/dl</small>}
              </span>
              <StatBadge value={monthStats?.lowest} />
            </div>
          </>
        )}
      </section>

      {/* Today's progress bar */}
      <section className="card progress-card" aria-label="Daily progress">
        <div className="progress-header">
          <strong>Today&apos;s progress</strong>
          <span>{filledSlots.length} of 4 readings added</span>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={filledSlots.length} aria-valuemin={0} aria-valuemax={4}>
          <div className="progress-fill" style={{ width: `${(filledSlots.length / 4) * 100}%` }} />
        </div>
        <div className="progress-dots">
          {SLOT_OPTIONS.map((s) => {
            const done = filledSlots.includes(s.value);
            return (
              <span key={s.value} className={`progress-dot-item${done ? ' done' : ''}`}>
                <span className="progress-dot" aria-hidden="true" />
                <span>{s.label}</span>
              </span>
            );
          })}
        </div>
      </section>

      {/* Main 2-column grid on desktop: Add Reading + Readings List */}
      <div className="dash-grid">
        <section id="add-reading">
          <ReadingForm
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            filledSlots={filledSlots}
            onSuccess={handleSave}
            editReading={editReading}
            onCancelEdit={() => setEditReading(null)}
          />
        </section>

        <section className="card" aria-busy={loading}>
          <h2 className="card-title">Readings for {formatFriendlyDate(selectedDate)}</h2>
          {loading ? (
            <>
              <span className="sr-only">Loading…</span>
              <ListRowSkeleton count={3} />
            </>
          ) : (
            <>
              <ReadingList
                readings={readings}
                onEdit={(r) => setEditReading(r)}
                onDelete={handleDelete}
              />
              {pagination.totalPages > 1 && (
                <div className="pagination-controls" aria-label="Readings pages">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  <span className="pagination-info">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Monthly Line Chart */}
      {loading ? <ChartSkeleton /> : <MonthlyChart month={month} data={chartData} />}
    </AppShell>
  );
}
