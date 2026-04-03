const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);
const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg']);
const uploadDirectory = path.join(__dirname, 'uploads', 'company-logos');

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDirectory);
  },
  filename: (req, file, cb) => {
    const companyId = sanitizeCompanyId(req.params.companyId);
    const extension = path.extname(file.originalname).toLowerCase() || getExtensionFromMimeType(file.mimetype);
    cb(null, `${companyId}-${Date.now()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const isValidExtension = ALLOWED_EXTENSIONS.has(extension);
    const isValidMimeType = ALLOWED_MIME_TYPES.has(file.mimetype);

    if (!isValidExtension || !isValidMimeType) {
      return cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'logo'));
    }

    cb(null, true);
  },
});

function sanitizeCompanyId(companyId) {
  return String(companyId).replace(/[^a-zA-Z0-9-_]/g, '');
}

function getExtensionFromMimeType(mimeType) {
  if (mimeType === 'image/png') {
    return '.png';
  }

  return '.jpg';
}

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
  });
}

app.use(express.static(path.join(__dirname, 'src')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.post('/api/companies/:companyId/logo', (req, res) => {
  const { companyId } = req.params;

  if (!companyId || !sanitizeCompanyId(companyId)) {
    return sendError(res, 400, 'companyId is required');
  }

  const contentType = req.headers['content-type'] || '';
  if (!contentType.includes('multipart/form-data')) {
    return sendError(res, 400, 'Content-Type must be multipart/form-data');
  }

  upload.single('logo')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return sendError(res, 400, 'File size must be 2MB or less');
      }

      return sendError(res, 400, 'Only .png and .jpg files are allowed');
    }

    if (error) {
      return sendError(res, 500, 'Unable to upload file');
    }

    if (!req.file) {
      return sendError(res, 400, 'Logo file is required in field "logo"');
    }

    return res.status(201).json({
      success: true,
      companyId,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      logoUrl: `/uploads/company-logos/${req.file.filename}`,
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
