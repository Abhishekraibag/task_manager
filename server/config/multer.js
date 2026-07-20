const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinary');

// Storage for user avatars
const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'task-manager/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 300, height: 300, crop: 'fill' }],
  },
});

// Storage for task attachments
const attachmentStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'task-manager/attachments',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'docx', 'xlsx', 'txt'],
    resource_type: 'auto',
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|pdf|docx|xlsx|txt/;
  const ext = allowed.test(file.originalname.toLowerCase());
  if (ext) return cb(null, true);
  cb(new Error('Unsupported file type'));
};

const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
});

const uploadAttachment = multer({
  storage: attachmentStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

module.exports = { uploadAvatar, uploadAttachment };
