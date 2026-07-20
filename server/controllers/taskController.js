const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');

// @desc    Get all tasks for the logged-in user (with search, filter, sort, pagination)
// @route   GET /api/tasks
// @access  Private
exports.getTasks = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    priority,
    category,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 10,
  } = req.query;

  // Admins can see all tasks; regular users see only tasks they created or are assigned to
  const query =
    req.user.role === 'admin'
      ? {}
      : { $or: [{ createdBy: req.user._id }, { assignedTo: req.user._id }] };

  if (search) {
    query.$text = { $search: search };
  }
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (category) query.category = category;

  const skip = (Number(page) - 1) * Number(limit);
  const sortOrder = order === 'asc' ? 1 : -1;

  const [tasks, total] = await Promise.all([
    Task.find(query)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(Number(limit)),
    Task.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: tasks.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    tasks,
  });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'name email avatar')
    .populate('createdBy', 'name email avatar');

  if (!task) return next(new ErrorResponse('Task not found', 404));

  const isOwner = task.createdBy._id.toString() === req.user._id.toString();
  const isAssignee = task.assignedTo && task.assignedTo._id.toString() === req.user._id.toString();
  if (req.user.role !== 'admin' && !isOwner && !isAssignee) {
    return next(new ErrorResponse('Not authorized to view this task', 403));
  }

  res.status(200).json({ success: true, task });
});

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user._id;

  if (req.file) {
    req.body.attachment = {
      url: req.file.path,
      publicId: req.file.filename,
      name: req.file.originalname,
    };
  }

  const task = await Task.create(req.body);
  const populated = await task.populate([
    { path: 'assignedTo', select: 'name email avatar' },
    { path: 'createdBy', select: 'name email avatar' },
  ]);

  // Emit real-time event
  const io = req.app.get('io');
  io.emit('task:created', populated);

  res.status(201).json({ success: true, task: populated });
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = asyncHandler(async (req, res, next) => {
  let task = await Task.findById(req.params.id);
  if (!task) return next(new ErrorResponse('Task not found', 404));

  const isOwner = task.createdBy.toString() === req.user._id.toString();
  if (req.user.role !== 'admin' && !isOwner) {
    return next(new ErrorResponse('Not authorized to update this task', 403));
  }

  if (req.file) {
    req.body.attachment = {
      url: req.file.path,
      publicId: req.file.filename,
      name: req.file.originalname,
    };
  }

  task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate([
    { path: 'assignedTo', select: 'name email avatar' },
    { path: 'createdBy', select: 'name email avatar' },
  ]);

  const io = req.app.get('io');
  io.emit('task:updated', task);

  res.status(200).json({ success: true, task });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);
  if (!task) return next(new ErrorResponse('Task not found', 404));

  const isOwner = task.createdBy.toString() === req.user._id.toString();
  if (req.user.role !== 'admin' && !isOwner) {
    return next(new ErrorResponse('Not authorized to delete this task', 403));
  }

  await task.deleteOne();

  const io = req.app.get('io');
  io.emit('task:deleted', { id: req.params.id });

  res.status(200).json({ success: true, message: 'Task deleted successfully' });
});

// @desc    Get dashboard statistics for the logged-in user
// @route   GET /api/tasks/stats/dashboard
// @access  Private
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const baseQuery =
    req.user.role === 'admin'
      ? {}
      : { $or: [{ createdBy: req.user._id }, { assignedTo: req.user._id }] };

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const [total, completed, pending, inProgress, cancelled, dueToday, recent] = await Promise.all([
    Task.countDocuments(baseQuery),
    Task.countDocuments({ ...baseQuery, status: 'Completed' }),
    Task.countDocuments({ ...baseQuery, status: 'Pending' }),
    Task.countDocuments({ ...baseQuery, status: 'In Progress' }),
    Task.countDocuments({ ...baseQuery, status: 'Cancelled' }),
    Task.countDocuments({ ...baseQuery, dueDate: { $gte: startOfDay, $lte: endOfDay } }),
    Task.find(baseQuery).sort({ updatedAt: -1 }).limit(5).select('title status updatedAt'),
  ]);

  // Priority breakdown for charts
  const priorityAgg = await Task.aggregate([
    { $match: baseQuery },
    { $group: { _id: '$priority', count: { $sum: 1 } } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      total,
      completed,
      pending,
      inProgress,
      cancelled,
      dueToday,
      recentActivities: recent,
      priorityBreakdown: priorityAgg,
    },
  });
});
