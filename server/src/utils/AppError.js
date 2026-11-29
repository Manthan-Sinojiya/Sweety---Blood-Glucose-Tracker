// src/utils/AppError.js
/**
 * Operational HTTP error with an explicit status code.
 */
class AppError extends Error {
  /**
   * @param {string} message - User-facing error message
   * @param {number} [statusCode=400] - HTTP status code
   */
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.status = statusCode;
    this.isOperational = true;
  }
}

module.exports = AppError;
