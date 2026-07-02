const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const isCloudinaryConfigured = !!(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log('Cloudinary configured successfully.');
} else {
  console.log('Cloudinary credentials missing. Falling back to local disk storage for uploads.');
  // Ensure local uploads directory exists
  const uploadDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
}

/**
 * Uploads a local file to Cloudinary or saves it locally.
 * @param {string} localFilePath Path to the temporary file on disk
 * @param {string} folder Folder name to categorize uploads
 * @returns {Promise<string>} The public URL of the uploaded image
 */
const uploadToCloud = async (localFilePath, folder = 'teamfolio') => {
  if (!localFilePath || !fs.existsSync(localFilePath)) {
    throw new Error('Invalid file path provided for upload');
  }

  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(localFilePath, {
        folder: folder,
        resource_type: 'auto',
      });
      // Delete temporary local file
      try {
        fs.unlinkSync(localFilePath);
      } catch (err) {
        console.error('Error deleting temp file:', err);
      }
      return result.secure_url;
    } catch (error) {
      console.error('Cloudinary upload failed, attempting local fallback:', error);
      // Fallback to local copy if Cloudinary upload fails
    }
  }

  // Local storage fallback
  const filename = `${Date.now()}-${path.basename(localFilePath)}`;
  const destinationPath = path.join(__dirname, '../../uploads', filename);

  // Move file from temp upload path to final uploads path
  fs.renameSync(localFilePath, destinationPath);

  // Return a relative URL that the frontend can append to the backend base URL
  return `/uploads/${filename}`;
};

module.exports = {
  uploadToCloud,
  isCloudinaryConfigured,
};
