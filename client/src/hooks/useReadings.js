// src/hooks/useReadings.js
import { useState, useEffect, useCallback } from 'react';
import {
  fetchReadingsApi,
  createReadingApi,
  updateReadingApi,
  deleteReadingApi,
  fetchChartApi,
} from '../api/readings';
import { fetchReportsApi } from '../api/reports';

/**
 * Loads readings, monthly overview stats, and monthly chart data for a selected date.
 * @param {string} selectedDate - "YYYY-MM-DD"
 */
export function useReadings(selectedDate) {
  const [readings, setReadings] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [monthStats, setMonthStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const month = selectedDate.slice(0, 7);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [readingsRes, reportsRes, chartRes] = await Promise.all([
        fetchReadingsApi({ date: selectedDate, page, limit: 20 }),
        fetchReportsApi(selectedDate),
        fetchChartApi(month),
      ]);
      setReadings(readingsRes.data || []);
      setPagination(readingsRes.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 });
      setMonthStats(reportsRes?.monthToDate || null);
      setChartData(chartRes?.data || []);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, page, month]);

  useEffect(() => {
    setPage(1);
  }, [selectedDate]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  async function saveReading(payload, editId) {
    if (editId) {
      await updateReadingApi(editId, payload);
    } else {
      await createReadingApi(payload);
    }
    await refetch();
  }

  async function removeReading(id) {
    await deleteReadingApi(id);
    await refetch();
  }

  return {
    readings,
    page,
    setPage,
    pagination,
    monthStats,
    chartData,
    loading,
    error,
    refetch,
    saveReading,
    removeReading,
  };
}
