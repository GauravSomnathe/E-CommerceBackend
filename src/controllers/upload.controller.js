const cloudinary = require('../config/cloudinary');
const asyncHandler = require('../middlewares/asyncHandler');
const fs = require('fs').promises;

/**
 * Upload a single image (expects multer -> req.file)
 * Route: POST /api/upload/image
 * Access: protected (admin in routes)
 */
exports.uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file provided' });

  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'ecommerce',
      use_filename: true,
      resource_type: 'image',
      quality: 'auto',
      fetch_format: 'auto'
    });

    // Remove temp file uploaded by multer
    await fs.unlink(req.file.path).catch(() => { /* ignore */ });

    res.status(201).json({
      message: 'Image uploaded',
      image: {
        url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
      }
    });
  } catch (err) {
    // try to cleanup temp file if still present
    if (req.file && req.file.path) await fs.unlink(req.file.path).catch(() => {});
    throw err;
  }
});

/**
 * Upload multiple images (expects multer -> req.files array)
 * Route: POST /api/upload/images
 * Access: protected (admin in routes)
 */
exports.uploadMultiple = asyncHandler(async (req, res) => {
  if (!req.files || !req.files.length) return res.status(400).json({ message: 'No files provided' });

  const uploadPromises = req.files.map(file =>
    cloudinary.uploader.upload(file.path, {
      folder: 'ecommerce',
      use_filename: true,
      resource_type: 'image',
      quality: 'auto',
      fetch_format: 'auto'
    }).then(async (result) => {
      // cleanup single temp file
      await fs.unlink(file.path).catch(() => {});
      return {
        url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format
      };
    })
  );

  const results = await Promise.all(uploadPromises);

  res.status(201).json({
    message: 'Images uploaded',
    images: results
  });
});

/**
 * Delete image by public_id
 * Route: DELETE /api/upload/image
 * Body: { public_id: string }
 * Access: protected (admin)
 */
exports.deleteImage = asyncHandler(async (req, res) => {
  const { public_id } = req.body;
  if (!public_id) return res.status(400).json({ message: 'public_id is required' });

  const result = await cloudinary.uploader.destroy(public_id, { resource_type: 'image' });

  // cloudinary returns result: 'ok' or 'not found'
  if (result.result === 'not found' || result.result === 'not found') {
    return res.status(404).json({ message: 'Image not found on Cloudinary' });
  }

  res.status(200).json({ message: 'Image deleted', result });
});
