// src/services/auth.service.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const userRepo = require('../repositories/user.repository');

const SALT_ROUNDS = 12;
// Pre-computed dummy hash so login takes constant time even for unknown emails
const DUMMY_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO6q0p5R2W7h3Z8xL5qR6K1x6y7z8A9B2';

async function register({ name, email, password }) {
  const existing = await userRepo.findByEmail(email);
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  return userRepo.createUser({ name, email, passwordHash });
}

async function login({ email, password }) {
  const user = await userRepo.findByEmail(email);
  const hashToCompare = user ? user.password_hash : DUMMY_HASH;
  const passwordMatches = await bcrypt.compare(password, hashToCompare);

  if (!user || !passwordMatches) {
    throw new AppError('Wrong email or password.', 401);
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.JWT_EXPIRES_IN,
    },
  );

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email },
  };
}

module.exports = { register, login };
