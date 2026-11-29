// src/validators/auth.validator.js – Zod schemas for auth routes
const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required.').max(100, 'Name is too long.').trim(),
  email: z.string().email('Please enter a valid email address.').max(255).toLowerCase(),
  password: z.string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.'),
}).strict();

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.').max(255).toLowerCase(),
  password: z.string().min(1, 'Password is required.').max(128),
}).strict();

/**
 * Parse `schema` with the given `data`.
 * On failure, throws an error that the centralised error handler recognises.
 */
function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const message = result.error.errors[0].message;
    const err = new Error(message);
    err.isValidation = true;
    err.status = 400;
    throw err;
  }
  return result.data;
}

module.exports = { registerSchema, loginSchema, validate };
