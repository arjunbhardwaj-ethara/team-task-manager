import { body, param } from 'express-validator';

export const mongoIdParam = [param('id').isMongoId().withMessage('Invalid resource id')];

export const projectValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }).withMessage('Title is too long'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('status').optional().isIn(['Active', 'Completed', 'On Hold']).withMessage('Invalid project status'),
  body('members').optional().isArray().withMessage('Members must be an array'),
  body('members.*').optional().isMongoId().withMessage('Invalid member id'),
  body('dueDate').isISO8601().withMessage('Valid due date is required')
];
