import { body, param } from 'express-validator';

export const userIdParam = [param('id').isMongoId().withMessage('Invalid user id')];

export const profileValidator = [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('avatar').optional().trim(),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];
