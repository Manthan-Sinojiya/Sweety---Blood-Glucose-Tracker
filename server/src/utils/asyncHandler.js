// src/utils/asyncHandler.js
/**
 * Wraps an async Express route handler and forwards rejections to next(err).
 * @param {Function} fn
 */
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
