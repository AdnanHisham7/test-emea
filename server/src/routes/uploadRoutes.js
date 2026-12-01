const express = require('express');
const multer = require('multer');
const { uploadImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Store uploaded file temporarily in memory (max 5 MB, images only)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      const err = new Error('Only image files (JPG, PNG, WebP) are allowed.');
      err.statusCode = 400;
      cb(err);
    }
  },
});

router.post('/', protect, upload.single('image'), uploadImage);

module.exports = router;
