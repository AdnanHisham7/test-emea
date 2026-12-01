const express = require('express');
const cors = require('cors');
const {
  configureCloudinary,
  isCloudinaryConfigured,
} = require('./config/cloudinary');
const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Initialize Cloudinary if environment keys are present
configureCloudinary();

// Allow requests from the configured frontend URL (or localhost during dev)
const allowedOrigin = (process.env.CLIENT_URL || 'http://localhost:5173').trim();
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

app.use(express.json());

// Health check endpoint for monitoring and deployment verification
app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Public app configuration (tells frontend if image upload is enabled)
app.get('/api/config', (_req, res) => {
  res.status(200).json({
    imageUploadEnabled: isCloudinaryConfigured(),
    allowedEmailDomain: (process.env.ALLOWED_EMAIL_DOMAIN || '').trim(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/upload', uploadRoutes);

// 404 & global error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
