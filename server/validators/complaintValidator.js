import { body } from 'express-validator';
import { validate } from './authValidator.js';
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES, COMPLAINT_PRIORITIES } from '../models/Complaint.js';

export const parseLocationMiddleware = (req, res, next) => {
  if (typeof req.body.location === 'string') {
    try {
      req.body.location = JSON.parse(req.body.location);
    } catch (e) {
      req.body.location = { address: req.body.location };
    }
  }

  if (!req.body.location || typeof req.body.location !== 'object') {
    req.body.location = {};
  }

  // Also support flat address or bracketed location keys from multipart/form-data
  if (!req.body.location.address) {
    if (req.body.address) {
      req.body.location.address = req.body.address;
    } else if (req.body['location[address]']) {
      req.body.location.address = req.body['location[address]'];
    }
  }

  if (!req.body.location.landmark) {
    req.body.location.landmark = req.body.landmark || req.body['location[landmark]'] || '';
  }

  if (req.body.location.latitude === undefined || req.body.location.latitude === null) {
    req.body.location.latitude = req.body.latitude || req.body['location[latitude]'] || 28.6139;
  }

  if (req.body.location.longitude === undefined || req.body.location.longitude === null) {
    req.body.location.longitude = req.body.longitude || req.body['location[longitude]'] || 77.2090;
  }

  next();
};

export const complaintValidator = [
  parseLocationMiddleware,

  body('title')
    .trim()
    .notEmpty()
    .withMessage('Complaint title is required')
    .isLength({ min: 5, max: 150 })
    .withMessage('Title must be between 5 and 150 characters'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Detailed description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('category')
    .trim()
    .notEmpty()
    .withMessage('Please select a civic category')
    .isIn(COMPLAINT_CATEGORIES)
    .withMessage('Selected category is not recognized by municipal system'),

  body('priority')
    .optional()
    .isIn(COMPLAINT_PRIORITIES)
    .withMessage('Invalid priority level specified'),

  body('location.address')
    .trim()
    .notEmpty()
    .withMessage('Location address or street name is required'),

  validate,
];

// Valid state machine transitions
export const ALLOWED_TRANSITIONS = {
  PENDING: ['UNDER_REVIEW', 'ASSIGNED', 'REJECTED'],
  UNDER_REVIEW: ['ASSIGNED', 'REJECTED'],
  ASSIGNED: ['IN_PROGRESS', 'UNDER_REVIEW'],
  IN_PROGRESS: ['RESOLVED', 'UNDER_REVIEW'],
  RESOLVED: ['CLOSED'],
  CLOSED: [],
  REJECTED: ['UNDER_REVIEW'], // Admin can reopen if needed
};

export const isValidTransition = (currentStatus, newStatus) => {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(newStatus);
};

export default { complaintValidator, isValidTransition };
