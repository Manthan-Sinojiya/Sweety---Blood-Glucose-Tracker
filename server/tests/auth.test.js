// tests/auth.test.js
require('dotenv').config();
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');

beforeAll(async () => {
  // Apply schema to test DB
  const fs = require('fs');
  const schema = fs.readFileSync(`${__dirname}/../src/db/schema.sql`, 'utf8');
  await pool.query(schema);
  // Clean slate
  await pool.query('TRUNCATE users, readings RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});

describe('POST /api/auth/register', () => {
  it('registers a new user and returns 201', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@test.com',
      password: 'secret1',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('alice@test.com');
    expect(res.body.user).not.toHaveProperty('password_hash');
  });

  it('lowercases the email on register', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'BOB@TEST.COM',
      password: 'secret1',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('bob@test.com');
  });

  it('returns 409 for duplicate email', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice2',
      email: 'alice@test.com',
      password: 'secret1',
    });
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice3',
      email: 'alice@test.com',
      password: 'secret1',
    });
    expect(res.status).toBe(409);
  });

  it('rejects short password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Eve',
      email: 'eve@test.com',
      password: 'abc',
    });
    expect(res.status).toBe(400);
  });

  it('stores password as a hash (not plain text)', async () => {
    const bcrypt = require('bcrypt');
    const { rows } = await pool.query('SELECT password_hash FROM users WHERE email=$1', ['alice@test.com']);
    expect(rows[0].password_hash).not.toBe('secret1');
    const matches = await bcrypt.compare('secret1', rows[0].password_hash);
    expect(matches).toBe(true);
  });
});

describe('POST /api/auth/login', () => {
  it('returns token + user on valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@test.com',
      password: 'secret1',
    });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('alice@test.com');
  });

  it('rejects wrong password with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@test.com',
      password: 'wrongpass',
    });
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('message');
  });

  it('rejects unknown email with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@test.com',
      password: 'secret1',
    });
    expect(res.status).toBe(401);
  });
});
