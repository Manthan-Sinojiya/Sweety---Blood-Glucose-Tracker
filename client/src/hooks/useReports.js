// src/hooks/useReports.js
import { useState, useEffect, useCallback } from 'react';
import { fetchReportsApi } from '../api/reports';
import { fetchChartApi } from '../api/readings';

/**
 * Loads daily, month-to-date, previous-month reports and monthly chart data.
 * @param {string} date - "YYYY-MM-DD"
 */
export function useReports(date) {
  const [reports, setReports] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const month = date.slice(0, 7);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [reportsRes, chartRes] = await Promise.all([
        fetchReportsApi(date),
        fetchChartApi(month),
      ]);
      setReports(reportsRes);
      setChartData(chartRes?.data || []);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [date, month]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { reports, chartData, loading, error, refetch };
}
