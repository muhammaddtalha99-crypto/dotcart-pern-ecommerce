const express = require('express');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { protect, adminOnly } = require('../middleware/auth');
const { httpError } = require('../middleware/error');

const router = express.Router();

const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', 'uploads'),
    // random name, extension decided by us (never trust the original file name)
    filename: (req, file, cb) => cb(null, crypto.randomBytes(12).toString('hex') + ALLOWED[file.mimetype]),
  }),
  limits: { fileSize: 4 * 1024 * 1024 }, // 4 MB
  fileFilter: (req, file, cb) =>
    ALLOWED[file.mimetype] ? cb(null, true) : cb(httpError(400, 'Only JPG, PNG, WEBP or GIF images are allowed')),
});

// POST /api/upload  (admin only) -> { url: "/uploads/abc123.jpg" }
router.post('/', protect, adminOnly, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return next(httpError(400, 'Image is too large (max 4 MB)'));
      return next(err.status ? err : httpError(400, err.message));
    }
    if (!req.file) return next(httpError(400, 'Choose an image first'));
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

module.exports = router;
