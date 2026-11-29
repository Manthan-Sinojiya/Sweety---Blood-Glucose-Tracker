// src/middleware/validate.js
// Reusable Zod validation middleware for body, query, and params.
const AppError = require('../utils/AppError');

/**
 * Validates `req.body`, `req.query`, and/or `req.params` against Zod schemas.
 * Attaches parsed values to `req.validated`.
 * @param {{ body?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny }} schemas
 */
function validate(schemas) {
  return function validationMiddleware(req, _res, next) {
    req.validated = req.validated || {};

    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        return next(new AppError(result.error.errors[0].message, 400));
      }
      req.validated[part] = result.data;
    }

    return next();
  };
}

module.exports = validate;
