import express from 'express';
import {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getComplaintById,
  updateComplaintStatus,
  assignComplaint,
  deleteComplaint,
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadImages } from '../middleware/uploadMiddleware.js';
import { complaintValidator } from '../validators/complaintValidator.js';

const router = express.Router();

// Citizen: Report new civic issue
router.post(
  '/',
  protect,
  authorize('citizen'),
  uploadImages.array('images', 5),
  complaintValidator,
  createComplaint
);

// Admin & Staff: View complaints (with role filtering, search, and pagination)
router.get('/', protect, authorize('admin', 'staff'), getComplaints);

// Citizen: View personal submitted complaints
router.get('/my', protect, authorize('citizen'), getMyComplaints);

// Public: Track complaint by ID e.g. CIV-284910
router.get('/track/:id', getComplaintById);

// Single complaint lookup with complete history timeline
router.get('/:id', getComplaintById);

// Update status (Admin / Staff) with work completion photographs
router.patch(
  '/:id/status',
  protect,
  authorize('admin', 'staff'),
  uploadImages.array('resolutionImages', 5),
  updateComplaintStatus
);

// Admin: Assign complaint to department & field staff
router.patch('/:id/assign', protect, authorize('admin'), assignComplaint);

// Citizen can cancel PENDING; Admin can delete
router.delete('/:id', protect, deleteComplaint);

export default router;
