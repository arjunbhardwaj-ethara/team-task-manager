import { body, param } from 'express-validator';

export const taskIdParam = [param('id').isMongoId().withMessage('Invalid task id')];

export const taskValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 140 }).withMessage('Title is too long'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('assignedTo').isMongoId().withMessage('Assigned member is required'),
  body('project').isMongoId().withMessage('Project is required'),
  body('status').optional().isIn(['Todo', 'In Progress', 'Completed', 'Overdue']).withMessage('Invalid task status'),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
  body('dueDate').isISO8601().withMessage('Valid due date is required')
];

export const taskUpdateValidator = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('assignedTo').optional().isMongoId().withMessage('Assigned member is invalid'),
  body('project').optional().isMongoId().withMessage('Project is invalid'),
  body('status').optional().isIn(['Todo', 'In Progress', 'Completed', 'Overdue']).withMessage('Invalid task status'),
  body('priority').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
  body('dueDate').optional().isISO8601().withMessage('Valid due date is required'),
  body('comment').optional().trim().isLength({ min: 1, max: 1000 }).withMessage('Comment must be 1 to 1000 characters')
];
