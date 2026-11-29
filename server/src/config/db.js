// src/config/db.js – single shared pg Pool instance
const { Pool } = require('pg');

// Use TEST_DATABASE_URL when running tests, otherwise DATABASE_URL
const connectionString =
  process.env.NODE_ENV === 'test'
    ? process.env.TEST_DATABASE_URL
    : process.env.DATABASE_URL;

const pool = new Pool({ connectionString });

module.exports = pool;
