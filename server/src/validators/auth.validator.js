// src/validators/auth.validator.js – Zod schemas for auth routes
const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required.').trim(),
  email: z.string().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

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
