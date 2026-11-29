// src/api/reports.js
import client from './client';

export async function fetchReportsApi(date) {
  const { data } = await client.get(`/reports?date=${date}`);
  return data;
}
