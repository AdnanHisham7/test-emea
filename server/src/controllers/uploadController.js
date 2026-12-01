const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

/**
 * POST /api/upload
 * Uploads a single image file from memory to Cloudinary and returns its secure URL.
 * Returns 503 if Cloudinary credentials are not configured.
 */
async function uploadImage(req, res, next) {
  try {
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        message: 'Image upload is not configured on this server.',
      });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please choose an image file.' });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'campus-lost-and-found',
          resource_type: 'image',
        },
        (error, uploaded) => {
          if (error) {
            reject(error);
          } else {
            resolve(uploaded);
          }
        }
      );
      stream.end(req.file.buffer);
    });

    return res.status(200).json({ imageUrl: result.secure_url });
  } catch (err) {
    return next(err);
  }
}

module.exports = { uploadImage };
