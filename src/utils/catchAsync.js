/**
 * Wraps an async Express handler so thrown errors are
 * forwarded to the centralized error middleware.
 *
 * @param {Function} fn — async (req, res, next) => {}
 * @returns {Function} Express middleware
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
