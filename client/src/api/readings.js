// src/api/readings.js
import client from './client';

export async function fetchReadingsApi({ date, page = 1, limit = 20 }) {
  const { data } = await client.get(`/readings?date=${date}&page=${page}&limit=${limit}`);
  return data;
}

export async function createReadingApi(payload) {
  const { data } = await client.post('/readings', payload);
  return data;
}

export async function updateReadingApi(id, payload) {
  const { data } = await client.put(`/readings/${id}`, payload);
  return data;
}

export async function deleteReadingApi(id) {
  await client.delete(`/readings/${id}`);
}

export async function fetchChartApi(month) {
  const { data } = await client.get(`/readings/chart?month=${month}`);
  return data;
}
