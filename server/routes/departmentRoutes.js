import express from 'express';
import {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  assignStaff,
  removeStaff,
  getAllStaff,
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { departmentValidator } from '../validators/departmentValidator.js';

const router = express.Router();

// Public / Authenticated read list
router.get('/', getDepartments);

// Admin-only meta query to list all field staff for assignment
router.get('/meta/all-staff', protect, authorize('admin'), getAllStaff);

// Single department lookup
router.get('/:id', protect, getDepartmentById);

// Admin-only CRUD operations
router.post('/', protect, authorize('admin'), departmentValidator, createDepartment);
router.put('/:id', protect, authorize('admin'), updateDepartment);
router.delete('/:id', protect, authorize('admin'), deleteDepartment);

// Admin-only Staff assignment operations
router.post('/:id/staff', protect, authorize('admin'), assignStaff);
router.delete('/:id/staff/:staffId', protect, authorize('admin'), removeStaff);

export default router;
