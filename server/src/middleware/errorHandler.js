/**
 * 404 handler for unknown API routes.
 */
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

/**
 * Central error handling middleware.
 * Normalizes common Mongoose, Multer, and application errors into clean JSON responses.
 */
function errorHandler(err, req, res, _next) {
  // Invalid MongoDB ObjectId (e.g. /api/items/not-a-valid-id)
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format.' });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors)[0]?.message || 'Validation failed.';
    return res.status(400).json({ message: firstMsg });
  }

  // MongoDB duplicate key error (e.g. email already exists)
  if (err.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Image must be smaller than 5 MB.' });
    }
    return res.status(400).json({ message: err.message });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Something went wrong on the server.';

  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Error ${statusCode}]:`, err);
  }

  return res.status(statusCode).json({ message });
}

module.exports = { notFound, errorHandler };
