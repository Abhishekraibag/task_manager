const express = require('express');
const router = express.Router();
const {
  updateProfile,
  changePassword,
  deleteAccount,
  getUsers,
  getUser,
  deleteUser,
  blockUser,
  unblockUser,
  getAnalytics,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { uploadAvatar } = require('../config/multer');

router.use(protect); // All user routes require authentication

// Own profile
router.put('/profile', uploadAvatar.single('avatar'), updateProfile);
router.put('/change-password', changePassword);
router.delete('/account', deleteAccount);

// Admin only
router.get('/analytics', authorize('admin'), getAnalytics);
router.get('/', authorize('admin'), getUsers);
router.get('/:id', authorize('admin'), getUser);
router.delete('/:id', authorize('admin'), deleteUser);
router.put('/:id/block', authorize('admin'), blockUser);
router.put('/:id/unblock', authorize('admin'), unblockUser);

module.exports = router;
