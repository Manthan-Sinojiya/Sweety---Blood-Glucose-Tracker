// tests/security.test.js – Security hardening tests
require('dotenv').config();
process.env.NODE_ENV = 'test';

const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');

let tokenA, tokenB, readingAId;

beforeAll(async () => {
  const fs = require('fs');
  const schema = fs.readFileSync(`${__dirname}/../src/db/schema.sql`, 'utf8');
  await pool.query(schema);
  await pool.query('TRUNCATE users, readings RESTART IDENTITY CASCADE');

  await request(app).post('/api/auth/register').send({
    name: 'SecA',
    email: 'seca@test.com',
    password: 'password1',
  });
  const loginA = await request(app).post('/api/auth/login').send({
    email: 'seca@test.com',
    password: 'password1',
  });
  tokenA = loginA.body.token;

  await request(app).post('/api/auth/register').send({
    name: 'SecB',
    email: 'secb@test.com',
    password: 'password1',
  });
  const loginB = await request(app).post('/api/auth/login').send({
    email: 'secb@test.com',
    password: 'password1',
  });
  tokenB = loginB.body.token;

  const today = new Date().toISOString().slice(0, 10);
  const created = await request(app)
    .post('/api/readings')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ date: today, slot: 'morning', value: 105 });
  readingAId = created.body.reading.id;
});

afterAll(async () => {
  await pool.end();
});

describe('Security hardening', () => {
  it('rejects missing, invalid, and expired JWT tokens with 401', async () => {
    const missing = await request(app).get('/api/readings');
    expect(missing.status).toBe(401);

    const invalid = await request(app)
      .get('/api/readings')
      .set('Authorization', 'Bearer not.a.valid.jwt');
    expect(invalid.status).toBe(401);

    const expiredToken = jwt.sign(
      { sub: 1, email: 'seca@test.com', name: 'SecA' },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '-10s' },
    );
    const expired = await request(app)
      .get('/api/reports')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expired.status).toBe(401);
  });

  it('returns 404 when accessing another user reading', async () => {
    const res = await request(app)
      .delete(`/api/readings/${readingAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(404);
  });

  it('rejects SQL-injection-style input safely with 400', async () => {
    const badId = await request(app)
      .delete("/api/readings/1' OR 1=1 --")
      .set('Authorization', `Bearer ${tokenA}`);
    expect(badId.status).toBe(400);

    const badDate = await request(app)
      .get("/api/readings?date=2026-01-01' OR '1'='1")
      .set('Authorization', `Bearer ${tokenA}`);
    expect(badDate.status).toBe(400);
  });

  it('rejects unknown fields in request body', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: today, slot: 'after_lunch', value: 110, user_id: 999 });
    expect(res.status).toBe(400);
  });

  it('rejects oversized body (> 10kb) with 413', async () => {
    const bigString = 'x'.repeat(15 * 1024);
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ note: bigString });
    expect(res.status).toBe(413);
  });

  it('enforces rate limiting on /api/auth/login (returns 429)', async () => {
    let got429 = false;
    for (let i = 0; i < 12; i++) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'seca@test.com', password: 'wrongpassword1' });
      if (res.status === 429) {
        got429 = true;
        break;
      }
    }
    expect(got429).toBe(true);
  }, 15000);
});
