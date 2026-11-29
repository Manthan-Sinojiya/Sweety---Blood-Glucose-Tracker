// tests/readings.test.js – validation rules + user isolation
require('dotenv').config();
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');

let tokenA, tokenB, userAId;

// Helper to create a user and return their JWT
async function createUser(name, email) {
  await request(app).post('/api/auth/register').send({ name, email, password: 'password1' });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'password1' });
  return res.body.token;
}

beforeAll(async () => {
  const fs = require('fs');
  const schema = fs.readFileSync(`${__dirname}/../src/db/schema.sql`, 'utf8');
  await pool.query(schema);
  await pool.query('TRUNCATE users, readings RESTART IDENTITY CASCADE');

  tokenA = await createUser('UserA', 'usera@test.com');
  tokenB = await createUser('UserB', 'userb@test.com');

  // Get userA's id for isolation tests
  const { rows } = await pool.query("SELECT id FROM users WHERE email='usera@test.com'");
  userAId = rows[0].id;
});

afterAll(async () => {
  await pool.end();
});

// ── Helper ────────────────────────────────────────────────────────────────────
function authPost(token, body) {
  return request(app)
    .post('/api/readings')
    .set('Authorization', `Bearer ${token}`)
    .send(body);
}

// ── Validation Rules ──────────────────────────────────────────────────────────
describe('Reading validation', () => {
  const today = new Date().toISOString().slice(0, 10);

  it('missing value → 400 "Please enter a glucose value."', async () => {
    const res = await authPost(tokenA, { date: today, slot: 'morning' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Please enter a glucose value.');
  });

  it('value below 40 → 400 "Value must be between 40 and 600 mg/dl."', async () => {
    const res = await authPost(tokenA, { date: today, slot: 'morning', value: 10 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Value must be between 40 and 600 mg/dl.');
  });

  it('value above 600 → 400 "Value must be between 40 and 600 mg/dl."', async () => {
    const res = await authPost(tokenA, { date: today, slot: 'morning', value: 700 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Value must be between 40 and 600 mg/dl.');
  });

  it('future date → 400 "Date cannot be in the future."', async () => {
    const future = '2099-01-01';
    const res = await authPost(tokenA, { date: future, slot: 'morning', value: 100 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Date cannot be in the future.');
  });

  it('invalid slot → 400', async () => {
    const res = await authPost(tokenA, { date: today, slot: 'midnight', value: 100 });
    expect(res.status).toBe(400);
  });

  it('duplicate slot → 409 with correct slot label', async () => {
    // First insert succeeds
    await authPost(tokenA, { date: today, slot: 'after_lunch', value: 110 });
    // Second insert same slot → 409
    const res = await authPost(tokenA, { date: today, slot: 'after_lunch', value: 115 });
    expect(res.status).toBe(409);
    expect(res.body.message).toBe('You already have an After lunch reading for this date.');
  });

  it('more than 4 readings per day → 400', async () => {
    // Seed 3 more slots (after_lunch already done above = 1 total so far)
    await authPost(tokenA, { date: today, slot: 'morning',         value: 90 });
    await authPost(tokenA, { date: today, slot: 'after_breakfast', value: 130 });
    await authPost(tokenA, { date: today, slot: 'after_dinner',    value: 150 });
    // 5th attempt
    const res = await authPost(tokenA, { date: today, slot: 'morning', value: 80 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('You can add only 4 readings per day.');
  });
});

// ── User Isolation ────────────────────────────────────────────────────────────
describe('User isolation', () => {
  let readingId;
  const yesterday = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  })();

  beforeAll(async () => {
    // Create a reading for User A
    const res = await authPost(tokenA, { date: yesterday, slot: 'morning', value: 95 });
    readingId = res.body.reading.id;
  });

  it('User B cannot GET User A readings (empty list, not data leak)', async () => {
    const res = await request(app)
      .get(`/api/readings?date=${yesterday}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0); // B sees nothing
  });

  it('User B cannot UPDATE User A reading → 404', async () => {
    const res = await request(app)
      .put(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ date: yesterday, slot: 'morning', value: 200 });
    expect(res.status).toBe(404);
  });

  it('User B cannot DELETE User A reading → 404', async () => {
    const res = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(404);
  });
});

// ── Pagination ────────────────────────────────────────────────────────────────
describe('Pagination on GET /api/readings', () => {
  it('returns page size, page 2, and pagination metadata', async () => {
    // User A already has 4 readings on today + 1 on yesterday = 5 readings total
    const res1 = await request(app)
      .get('/api/readings?page=1&limit=2')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res1.status).toBe(200);
    expect(res1.body.data).toHaveLength(2);
    expect(res1.body.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 5,
      totalPages: 3,
    });

    const res2 = await request(app)
      .get('/api/readings?page=2&limit=2')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res2.status).toBe(200);
    expect(res2.body.data).toHaveLength(2);
    expect(res2.body.pagination.page).toBe(2);
  });

  it('rejects invalid page or limit with 400', async () => {
    const badPage = await request(app)
      .get('/api/readings?page=0')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(badPage.status).toBe(400);
    expect(badPage.body).toHaveProperty('message');

    const badLimit = await request(app)
      .get('/api/readings?limit=101')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(badLimit.status).toBe(400);
    expect(badLimit.body).toHaveProperty('message');

    const nonNumeric = await request(app)
      .get('/api/readings?page=abc')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(nonNumeric.status).toBe(400);
  });
});

// ── Monthly Chart ─────────────────────────────────────────────────────────────
describe('GET /api/readings/chart', () => {
  it('returns daily averages for the requested month only', async () => {
    const month = new Date().toISOString().slice(0, 7);
    const res = await request(app)
      .get(`/api/readings/chart?month=${month}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
    expect(res.body.month).toBe(month);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0]).toHaveProperty('date');
    expect(res.body.data[0]).toHaveProperty('average');

    // User B has no readings in this month
    const resB = await request(app)
      .get(`/api/readings/chart?month=${month}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(resB.status).toBe(200);
    expect(resB.body.data).toEqual([]);
  });

  it('rejects missing or invalid month format with 400', async () => {
    const bad = await request(app)
      .get('/api/readings/chart?month=2026-13')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(bad.status).toBe(400);
    expect(bad.body).toHaveProperty('message');

    const missing = await request(app)
      .get('/api/readings/chart')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(missing.status).toBe(400);
  });
});
