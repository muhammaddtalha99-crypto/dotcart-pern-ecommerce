const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler, httpError, isUuid } = require('./error');

const getToken = (req) => {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
};

// must be logged in
const protect = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (!token) throw httpError(401, 'Please log in first');
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, 'Session expired, please log in again');
  }
  const user = isUuid(decoded.id) ? await User.findByPk(decoded.id) : null; // old Mongo tokens fail here
  if (!user) throw httpError(401, 'User no longer exists');
  req.user = user;
  next();
});

// logged in OR guest (used for checkout)
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = isUuid(decoded.id) ? await User.findByPk(decoded.id) : null;
    } catch {
      /* treat as guest */
    }
  }
  next();
});

const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') return next(httpError(403, 'Admins only'));
  next();
};

module.exports = { protect, optionalAuth, adminOnly };