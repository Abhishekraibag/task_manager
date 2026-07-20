const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getDashboardStats,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadAttachment } = require('../config/multer');

router.use(protect); // All task routes require authentication

router.get('/stats/dashboard', getDashboardStats);

router
  .route('/')
  .get(getTasks)
  .post(
    uploadAttachment.single('attachment'),
    [
      body('title').trim().notEmpty().withMessage('Task title is required'),
      body('status')
        .optional()
        .isIn(['Pending', 'In Progress', 'Completed', 'Cancelled'])
        .withMessage('Invalid status'),
      body('priority')
        .optional()
        .isIn(['Low', 'Medium', 'High', 'Urgent'])
        .withMessage('Invalid priority'),
    ],
    validate,
    createTask
  );

router
  .route('/:id')
  .get(getTask)
  .put(uploadAttachment.single('attachment'), updateTask)
  .delete(deleteTask);

module.exports = router;
