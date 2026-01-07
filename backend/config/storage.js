const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  // 👇 CHANGE THIS SECTION TO A FUNCTION
  params: async (req, file) => {
    return {
      folder: 'educational-platform',
      // Explicitly tell Cloudinary to auto-detect based on file content
      resource_type: 'auto', 
      allowed_formats: ['jpg', 'png', 'pdf', 'jpeg', 'mp4', 'mkv'],
    };
  },
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB Limit
  }
});

module.exports = { upload, cloudinary };