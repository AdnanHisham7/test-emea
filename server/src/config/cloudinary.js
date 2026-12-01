const cloudinary = require('cloudinary').v2;

/**
 * Checks whether all three required Cloudinary environment variables are set.
 * The app works seamlessly without Cloudinary by hiding upload inputs.
 */
function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_CLOUD_NAME.trim() !== '' &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_KEY.trim() !== '' &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_API_SECRET.trim() !== ''
  );
}

/**
 * Initializes the Cloudinary SDK if credentials are provided.
 */
function configureCloudinary() {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
      api_key: process.env.CLOUDINARY_API_KEY.trim(),
      api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
    });
  }
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  configureCloudinary,
};
