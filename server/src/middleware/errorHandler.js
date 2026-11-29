// src/middleware/errorHandler.js
// Centralised error handler – every throw/next(err) ends up here.

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload.' });
  }

  // Zod validation errors (thrown as { status, message })
  if (err.isValidation) {
    return res.status(err.status || 400).json({ message: err.message });
  }

  // Generic HTTP errors created with createError()
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }

  // Unexpected errors – don't leak internals in production
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error.' });
}

module.exports = errorHandler;
