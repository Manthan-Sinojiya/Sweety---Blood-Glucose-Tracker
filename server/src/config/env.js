// src/config/env.js
// Validates required environment variables at startup and fails fast.
const { z } = require('zod');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1).optional(),
  TEST_DATABASE_URL: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(1, 'FATAL: JWT_SECRET environment variable is required.'),
  JWT_EXPIRES_IN: z.string().min(1).default('7d'),
  CLIENT_URL: z.string().optional(),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const first = parsed.error.errors[0];
  throw new Error(`Environment configuration error (${first.path.join('.')}): ${first.message}`);
}

const env = parsed.data;
const dbUrl = env.NODE_ENV === 'test' ? env.TEST_DATABASE_URL : env.DATABASE_URL;
if (!dbUrl) {
  throw new Error(
    env.NODE_ENV === 'test'
      ? 'FATAL: TEST_DATABASE_URL is required when NODE_ENV=test.'
      : 'FATAL: DATABASE_URL is required.',
  );
}

module.exports = {
  ...env,
  DB_CONNECTION_STRING: dbUrl,
  CORS_ORIGIN: env.CLIENT_URL || env.CLIENT_ORIGIN,
};
