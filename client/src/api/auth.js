// src/api/auth.js
import client from './client';

export async function loginRequest(payload) {
  const { data } = await client.post('/auth/login', payload);
  return data;
}

export async function registerRequest(payload) {
  const { data } = await client.post('/auth/register', payload);
  return data;
}
