import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  logout,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { registerValidator, loginValidator } from '../validators/authValidator.js';

const router = express.Router();

// Public Authentication Endpoints
router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.post('/logout', logout);

// Protected Profile Endpoints
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

export default router;
