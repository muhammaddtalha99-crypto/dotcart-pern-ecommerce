// wraps async route handlers so errors reach the error middleware
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const notFound = (req, res) =>
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });

const errorHandler = (err, req, res, next) => {
  let status = err.status || (res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Server error';

  // Sequelize (PostgreSQL) errors
  if (err.name === 'SequelizeValidationError') {
    status = 400;
    message = err.errors.map((e) => e.message).join(', ');
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    status = 400;
    message = `${Object.keys(err.fields || {})[0] || 'value'} already exists`;
  }
  if (err.name === 'SequelizeDatabaseError' && /invalid input syntax for type uuid/.test(err.message)) {
    status = 404;
    message = 'Resource not found';
  }

  res.status(status).json({ message });
};

// helper: create an error with a status code
const httpError = (status, message) => {
  const e = new Error(message);
  e.status = status;
  return e;
};

// true when the text looks like an id (ids are UUIDs in PostgreSQL)
const isUuid = (s) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s));

module.exports = { asyncHandler, notFound, errorHandler, httpError, isUuid };