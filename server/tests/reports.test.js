// tests/reports.test.js – report aggregates, empty state, and average rounding
require('dotenv').config();
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');

let token;

async function createUser() {
  await request(app)
    .post('/api/auth/register')
    .send({ name: 'ReportUser', email: 'report@test.com', password: 'password1' });
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'report@test.com', password: 'password1' });
  return res.body.token;
}

async function addReading(tok, date, slot, value) {
  return request(app)
    .post('/api/readings')
    .set('Authorization', `Bearer ${tok}`)
    .send({ date, slot, value });
}

beforeAll(async () => {
  const fs = require('fs');
  const schema = fs.readFileSync(`${__dirname}/../src/db/schema.sql`, 'utf8');
  await pool.query(schema);
  await pool.query('TRUNCATE users, readings RESTART IDENTITY CASCADE');
  token = await createUser();
});

afterAll(async () => {
  await pool.end();
});

describe('Reports API', () => {
  it('returns count 0 and null aggregates when there are no readings', async () => {
    const res = await request(app)
      .get('/api/reports?date=2020-01-15')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    const { daily } = res.body;
    expect(daily.count).toBe(0);
    expect(daily.highest).toBeNull();
    expect(daily.lowest).toBeNull();
    expect(daily.average).toBeNull();
  });

  it('computes aggregates correctly and rounds average to 1 decimal', async () => {
    // Add readings: 90, 100, 110  → avg = 100.0 exactly; also test 95,105 → avg=100.0
    // Use a past date that won't collide
    const date = '2024-06-15';
    await addReading(token, date, 'morning',         90);
    await addReading(token, date, 'after_breakfast', 100);
    await addReading(token, date, 'after_lunch',     111); // avg = 100.333... → 100.3

    const res = await request(app)
      .get(`/api/reports?date=${date}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    const { daily } = res.body;
    expect(daily.count).toBe(3);
    expect(daily.highest).toBe(111);
    expect(daily.lowest).toBe(90);
    expect(daily.average).toBe(100.3); // 301/3 = 100.333 rounded to 1dp
  });

  it('monthly report spans correct date range', async () => {
    const res = await request(app)
      .get('/api/reports?date=2024-06-15')
      .set('Authorization', `Bearer ${token}`);
    expect(res.body.monthToDate.from).toBe('2024-06-01');
    expect(res.body.monthToDate.to).toBe('2024-06-15');
    expect(res.body.previousMonth.from).toBe('2024-05-01');
    expect(res.body.previousMonth.to).toBe('2024-05-31');
  });

  it('previous month count is 0 when no data there', async () => {
    const res = await request(app)
      .get('/api/reports?date=2024-06-15')
      .set('Authorization', `Bearer ${token}`);
    expect(res.body.previousMonth.count).toBe(0);
    expect(res.body.previousMonth.highest).toBeNull();
  });
});
