import { body } from 'express-validator';
import { validate } from './authValidator.js';
import { COMPLAINT_CATEGORIES } from '../models/Complaint.js';

export const departmentValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Department name is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Department name must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('categoryHandled')
    .optional()
    .isArray()
    .withMessage('Categories handled must be an array of category names'),

  body('categoryHandled.*')
    .optional()
    .isIn(COMPLAINT_CATEGORIES)
    .withMessage(`Invalid civic category specified`),

  validate,
];

export default departmentValidator;
