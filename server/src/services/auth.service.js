// src/services/auth.service.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const SALT_ROUNDS = 12;
// Pre-computed dummy hash so login takes constant time even for unknown emails
const DUMMY_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO6q0p5R2W7h3Z8xL5qR6K1x6y7z8A9B2';

/**
 * Register a new user.
 * @returns {object} The new user row (without password_hash).
 */
async function register({ name, email, password }) {
  // Check for duplicate email
  const existing = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email],
  );
  if (existing.rows.length > 0) {
    const err = new Error('An account with this email already exists.');
    err.isValidation = true;
    err.status = 409;
    throw err;
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at`,
    [name, email, password_hash],
  );

  return rows[0];
}

/**
 * Verify credentials and return a signed JWT + user info.
 */
async function login({ email, password }) {
  const { rows } = await pool.query(
    'SELECT id, name, email, password_hash FROM users WHERE email = $1',
    [email],
  );

  const user = rows[0];
  const hashToCompare = user ? user.password_hash : DUMMY_HASH;
  const passwordMatches = await bcrypt.compare(password, hashToCompare);
  const isValid = Boolean(user && passwordMatches);

  if (!isValid) {
    const err = new Error('Wrong email or password.');
    err.isValidation = true;
    err.status = 401;
    throw err;
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
  );

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email },
  };
}

module.exports = { register, login };
