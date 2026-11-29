// tests/middleware.test.js – Unit tests for AppError, validate middleware, and date utils
require('dotenv').config();
process.env.NODE_ENV = 'test';

const { z } = require('zod');
const AppError = require('../src/utils/AppError');
const validate = require('../src/middleware/validate');
const { todayString } = require('../src/utils/date');

describe('AppError', () => {
  it('sets message, statusCode, status, and isOperational', () => {
    const err = new AppError('Not allowed', 403);
    expect(err).toBeInstanceOf(Error);
    expect(err.message).toBe('Not allowed');
    expect(err.statusCode).toBe(403);
    expect(err.status).toBe(403);
    expect(err.isOperational).toBe(true);
  });

  it('defaults statusCode to 400', () => {
    const err = new AppError('Bad input');
    expect(err.statusCode).toBe(400);
  });
});

describe('validate middleware', () => {
  const middleware = validate({
    params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }),
    body: z.object({ value: z.number().int() }).strict(),
  });

  it('attaches parsed params and body to req.validated on valid input', () => {
    const req = { params: { id: '42' }, body: { value: 110 } };
    const next = jest.fn();
    middleware(req, {}, next);

    expect(req.validated).toEqual({
      params: { id: 42 },
      body: { value: 110 },
    });
    expect(next).toHaveBeenCalledWith();
  });

  it('forwards AppError(400) to next() on invalid input', () => {
    const req = { params: { id: 'abc' }, body: { value: 110 } };
    const next = jest.fn();
    middleware(req, {}, next);

    const passedErr = next.mock.calls[0][0];
    expect(passedErr).toBeInstanceOf(AppError);
    expect(passedErr.statusCode).toBe(400);
  });
});

describe('todayString', () => {
  it('returns YYYY-MM-DD format', () => {
    expect(todayString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
