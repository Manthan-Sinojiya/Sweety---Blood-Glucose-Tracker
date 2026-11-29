// src/config/db.js – Shared PostgreSQL connection pool
const { Pool } = require('pg');
const env = require('./env');

const pool = new Pool({
  connectionString: env.DB_CONNECTION_STRING,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

module.exports = pool;
