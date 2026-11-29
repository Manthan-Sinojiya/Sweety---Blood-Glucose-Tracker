// src/middleware/errorHandler.js
// Centralised error handler – never leaks stack traces or DB internals.
const env = require('../config/env');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload.' });
  }

  const status = err.statusCode || err.status;
  if (status) {
    return res.status(status).json({ message: err.message });
  }

  if (env.NODE_ENV !== 'production') {
    console.error('Unhandled error:', err);
  }
  return res.status(500).json({ message: 'Internal server error.' });
}

module.exports = errorHandler;
