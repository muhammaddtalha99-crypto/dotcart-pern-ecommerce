
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { protect, adminOnly } = require('../middleware/auth');
const { httpError } = require('../middleware/error');

const router = express.Router();

const ALLOWED = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};

const upload = multer({
  storage: multer.memoryStorage(),

  limits: { fileSize: 1024 * 1024 },

  fileFilter: (req, file, cb) =>
    ALLOWED[file.mimetype]
      ? cb(null, true)
      : cb(httpError(400, 'Only JPG, PNG, WEBP or GIF images are allowed')),
});

// POST /api/upload (admin only)
router.post('/', protect, adminOnly, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE')
        return next(httpError(400, 'Image is too large (max 1 MB)'));

      return next(err.status ? err : httpError(400, err.message));
    }

    if (!req.file)
      return next(httpError(400, 'Choose an image first'));

    res.status(201).json({
      url: `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
    });
  });
});

module.exports = router;
