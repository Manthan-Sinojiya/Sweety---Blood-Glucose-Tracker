// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SLOT_OPTIONS } from '../constants/readings';
import { formatFriendlyDate, todayLocal } from '../utils/date';
import { useReadings } from '../hooks/useReadings';
import { useToast } from '../hooks/useToast';
import PageLayout from '../components/layout/PageLayout';
import PageMeta from '../components/layout/PageMeta';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import StatCard from '../components/ui/StatCard';
import Toast from '../components/ui/Toast';
import { StatCardSkeleton, ListRowSkeleton, ChartSkeleton } from '../components/ui/Skeleton';
import DatePicker from '../components/readings/DatePicker';
import ReadingForm from '../components/readings/ReadingForm';
import ReadingList from '../components/readings/ReadingList';
import GlucoseChart from '../components/charts/GlucoseChart';

export default function Dashboard() {
  const { hash } = useLocation();
  const activeTab = hash === '#add-reading' ? 'add' : 'overview';

  const [selectedDate, setSelectedDate] = useState(todayLocal());
  const [editReading, setEditReading] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const { message: successMessage, showToast } = useToast(3000);
  const {
    readings,
    page,
    setPage,
    pagination,
    monthStats,
    chartData,
    loading,
    error: fetchError,
    refetch,
    saveReading,
    removeReading,
  } = useReadings(selectedDate);

  const month = selectedDate.slice(0, 7);

  useEffect(() => {
    setEditReading(null);
  }, [selectedDate]);

  useEffect(() => {
    if (hash === '#add-reading') {
      document.getElementById('add-reading')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  async function handleSave(payload, editId) {
    await saveReading(payload, editId);
    if (editId) {
      setEditReading(null);
      showToast('Reading updated ✓');
    } else {
      showToast('Reading saved ✓');
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTargetId) return;
    try {
      await removeReading(deleteTargetId);
      showToast('Reading deleted ✓');
    } finally {
      setDeleteTargetId(null);
    }
  }

  const filledSlots = readings.map((r) => r.slot);
  const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;

  return (
    <PageLayout activeTab={activeTab}>
      <PageMeta title="Dashboard – Sweety" noindex />

      <DatePicker date={selectedDate} onChange={setSelectedDate} />

      <Toast message={successMessage} />
      <Alert message={fetchError} onRetry={fetchError ? refetch : undefined} />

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
            <StatCard label="Latest reading" value={latestReading?.value} />
            <StatCard label="Average (this month)" value={monthStats?.average} decimals={1} />
            <StatCard label="Highest (this month)" value={monthStats?.highest} />
            <StatCard label="Lowest (this month)" value={monthStats?.lowest} />
          </>
        )}
      </section>

      <Card as="section" className="progress-card" aria-label="Daily progress">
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
      </Card>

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

        <Card as="section" aria-busy={loading}>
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
                onDelete={(id) => setDeleteTargetId(id)}
              />
              {pagination.totalPages > 1 && (
                <div className="pagination-controls" aria-label="Readings pages">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="pagination-info">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      {loading ? <ChartSkeleton /> : <GlucoseChart month={month} data={chartData} />}

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete reading"
        message="Are you sure?"
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </PageLayout>
  );
}
