// src/pages/Dashboard.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';
import { formatFriendlyDate } from '../helpers/dateLabels';

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function Dashboard() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  const [selectedDate,   setSelectedDate]   = useState(todayLocal());
  const [readings,       setReadings]       = useState([]);
  const [page,           setPage]           = useState(1);
  const [pagination,     setPagination]     = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading,        setLoading]        = useState(false);
  const [fetchError,     setFetchError]     = useState('');
  const [editReading,    setEditReading]    = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const timerRef = useRef(null);

  function showSuccess(msg) {
    setSuccessMessage(msg);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSuccessMessage(''), 3000);
  }

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const fetchReadings = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const { data } = await api.get(`/readings?date=${selectedDate}&page=${page}&limit=20`);
      setReadings(data.data);
      setPagination(data.pagination);
    } catch {
      setFetchError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, page]);

  useEffect(() => {
    setPage(1);
    setEditReading(null);
  }, [selectedDate]);

  useEffect(() => {
    fetchReadings();
  }, [fetchReadings]);

  async function handleSave(payload, editId) {
    if (editId) {
      await api.put(`/readings/${editId}`, payload);
      setEditReading(null);
      showSuccess('Reading updated ✓');
    } else {
      await api.post('/readings', payload);
      showSuccess('Reading saved ✓');
    }
    fetchReadings();
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/readings/${id}`);
      showSuccess('Reading deleted ✓');
      fetchReadings();
    } catch {
      setFetchError('Something went wrong. Please try again.');
    }
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  const filledSlots = readings.map((r) => r.slot);

  return (
    <div className="dashboard">
      <div className="dashboard-topbar">
        <h1 className="dashboard-greeting">Hello, {auth?.user?.name} 👋</h1>
        <button type="button" className="btn btn-outline" onClick={handleLogout}>
          Log out
        </button>
      </div>

      {successMessage && (
        <div className="toast-success" role="status" aria-live="polite">
          {successMessage}
        </div>
      )}

      <div className="dashboard-stack">
        <ReadingForm
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          filledSlots={filledSlots}
          onSuccess={handleSave}
          editReading={editReading}
          onCancelEdit={() => setEditReading(null)}
        />

        <section className="card">
          <h2 className="card-title">Readings for {formatFriendlyDate(selectedDate)}</h2>
          {loading && <div className="spinner-row"><span className="spinner" aria-hidden="true" /> Loading...</div>}
          {fetchError && <div className="form-error" role="alert">{fetchError}</div>}
          {!loading && (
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
    </div>
  );
}
