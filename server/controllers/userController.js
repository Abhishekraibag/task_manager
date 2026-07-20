const User = require('../models/User');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');
const cloudinary = require('../config/cloudinary');

// ---------- Profile (any authenticated user) ----------

// @desc    Update own profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {};
  if (req.body.name) fieldsToUpdate.name = req.body.name;
  if (req.body.email) fieldsToUpdate.email = req.body.email;

  if (req.file) {
    fieldsToUpdate.avatar = req.file.path;
  }

  const user = await User.findByIdAndUpdate(req.user._id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, user });
});

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
exports.changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return next(new ErrorResponse('Current password is incorrect', 401));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({ success: true, message: 'Password updated successfully' });
});

// @desc    Delete own account
// @route   DELETE /api/users/account
// @access  Private
exports.deleteAccount = asyncHandler(async (req, res) => {
  await Task.deleteMany({ createdBy: req.user._id });
  await User.findByIdAndDelete(req.user._id);

  res.cookie('token', 'none', { expires: new Date(Date.now() + 10 * 1000), httpOnly: true });
  res.status(200).json({ success: true, message: 'Account deleted successfully' });
});

// ---------- Admin only ----------

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 10 } = req.query;
  const query = search
    ? { $or: [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] }
    : {};

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    users,
  });
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, user });
});

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new ErrorResponse('User not found', 404));

  await Task.deleteMany({ createdBy: user._id });
  await user.deleteOne();

  res.status(200).json({ success: true, message: 'User deleted successfully' });
});

// @desc    Block a user
// @route   PUT /api/users/:id/block
// @access  Private/Admin
exports.blockUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: true }, { new: true });
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, message: 'User blocked', user });
});

// @desc    Unblock a user
// @route   PUT /api/users/:id/unblock
// @access  Private/Admin
exports.unblockUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: false }, { new: true });
  if (!user) return next(new ErrorResponse('User not found', 404));
  res.status(200).json({ success: true, message: 'User unblocked', user });
});

// @desc    Get platform-wide analytics
// @route   GET /api/users/analytics
// @access  Private/Admin
exports.getAnalytics = asyncHandler(async (req, res) => {
  const [totalUsers, totalTasks, blockedUsers, verifiedUsers, tasksByStatus, tasksByPriority] =
    await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      User.countDocuments({ isBlocked: true }),
      User.countDocuments({ isVerified: true }),
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Task.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    ]);

  res.status(200).json({
    success: true,
    analytics: {
      totalUsers,
      totalTasks,
      blockedUsers,
      verifiedUsers,
      tasksByStatus,
      tasksByPriority,
    },
  });
});
