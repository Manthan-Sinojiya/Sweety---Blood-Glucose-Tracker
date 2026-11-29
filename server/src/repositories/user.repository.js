// src/repositories/user.repository.js
// SQL-only data access for users.
const pool = require('../config/db');

/**
 * Find a user by normalized email.
 * @param {string} email
 */
async function findByEmail(email) {
  const { rows } = await pool.query(
    'SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1',
    [email],
  );
  return rows[0] || null;
}

/**
 * Insert a new user and return public fields only.
 * @param {{ name: string, email: string, passwordHash: string }} data
 */
async function createUser({ name, email, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at`,
    [name, email, passwordHash],
  );
  return rows[0];
}

module.exports = { findByEmail, createUser };
