import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import ComplaintHistory from '../models/ComplaintHistory.js';
import Notification from '../models/Notification.js';
import Department from '../models/Department.js';
import User from '../models/User.js';
import { isValidTransition } from '../validators/complaintValidator.js';
import devStore from '../services/devStore.js';

/**
 * @desc    Submit a new civic complaint
 * @route   POST /api/complaints
 * @access  Private/Citizen
 */
export const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;
    let locationData = req.body.location;

    // Handle parsed location if sent as stringified JSON in multipart/form-data
    if (typeof locationData === 'string') {
      try {
        locationData = JSON.parse(locationData);
      } catch (e) {
        locationData = { address: locationData };
      }
    }

    if (!locationData || typeof locationData !== 'object') {
      locationData = {};
    }

    if (!locationData.address) {
      locationData.address = req.body.address || req.body['location[address]'] || '';
    }
    if (!locationData.landmark) {
      locationData.landmark = req.body.landmark || req.body['location[landmark]'] || '';
    }
    if (locationData.latitude === undefined || locationData.latitude === null) {
      locationData.latitude = req.body.latitude || req.body['location[latitude]'] || 28.6139;
    }
    if (locationData.longitude === undefined || locationData.longitude === null) {
      locationData.longitude = req.body.longitude || req.body['location[longitude]'] || 77.2090;
    }

    if (!locationData || !locationData.address) {
      return res.status(400).json({
        success: false,
        message: 'Location address or landmark is required.',
      });
    }

    // Process uploaded images from Multer
    const images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        images.push(`/uploads/${file.filename}`);
      });
    }

    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const complaint = await Complaint.create({
        title,
        description,
        category,
        priority: priority || 'MEDIUM',
        images,
        location: {
          address: locationData.address,
          latitude: Number(locationData.latitude) || 28.6139,
          longitude: Number(locationData.longitude) || 77.2090,
          landmark: locationData.landmark || '',
        },
        citizen: req.user._id,
      });

      // Create initial history record
      await ComplaintHistory.create({
        complaint: complaint._id,
        oldStatus: 'SUBMITTED',
        newStatus: 'PENDING',
        updatedBy: req.user._id,
        remarks: 'Complaint registered by citizen with geotagged photo proof.',
        images,
      });

      // Create confirmation notification
      await Notification.create({
        recipient: req.user._id,
        complaint: complaint._id,
        title: 'Complaint Registered',
        message: `Your complaint (${complaint.complaintId}) has been successfully submitted and is pending municipal review.`,
      });

      const populatedComplaint = await Complaint.findById(complaint._id).populate(
        'citizen',
        'name email phone'
      );

      return res.status(201).json({
        success: true,
        message: 'Complaint submitted successfully',
        data: populatedComplaint,
      });
    } else {
      const complaint = await devStore.createComplaint(
        {
          title,
          description,
          category,
          priority,
          images,
          location: locationData,
        },
        req.user
      );

      return res.status(201).json({
        success: true,
        message: 'Complaint submitted successfully',
        data: complaint,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all complaints (Role filtered: Admin sees all, Staff sees assigned)
 * @route   GET /api/complaints
 * @access  Private (Admin / Staff)
 */
export const getComplaints = async (req, res, next) => {
  try {
    const isDBConnected = mongoose.connection.readyState === 1;
    const { status, category, priority, department, q } = req.query;

    if (isDBConnected) {
      const query = {};

      // Field staff should only see their own assigned work orders.
      if (req.user.role === 'staff') {
        query.assignedTo = req.user._id;
      }

      if (status) query.status = status;
      if (category) query.category = category;
      if (priority) query.priority = priority;
      if (department) query.department = department;

      if (q) {
        query.$and = query.$and || [];
        query.$and.push({
          $or: [
            { title: { $regex: q, $options: 'i' } },
            { description: { $regex: q, $options: 'i' } },
            { complaintId: { $regex: q, $options: 'i' } },
            { 'location.address': { $regex: q, $options: 'i' } },
          ],
        });
      }

      const complaints = await Complaint.find(query)
        .populate('citizen', 'name email phone')
        .populate('department', 'name')
        .populate('assignedTo', 'name phone')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: complaints.length,
        data: complaints,
      });
    } else {
      const filter = { status, category, priority, departmentId: department, q };
      if (req.user.role === 'staff') {
        filter.assignedToId = req.user._id;
        delete filter.departmentId;
      }

      const complaints = await devStore.getComplaints(filter);
      return res.status(200).json({
        success: true,
        count: complaints.length,
        data: complaints,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current citizen's complaints
 * @route   GET /api/complaints/my
 * @access  Private/Citizen
 */
export const getMyComplaints = async (req, res, next) => {
  try {
    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const complaints = await Complaint.find({ citizen: req.user._id })
        .populate('department', 'name')
        .populate('assignedTo', 'name phone')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: complaints.length,
        data: complaints,
      });
    } else {
      const complaints = await devStore.getComplaints({ citizenId: req.user._id });
      return res.status(200).json({
        success: true,
        count: complaints.length,
        data: complaints,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single complaint by ID or Tracking ID with full timeline history
 * @route   GET /api/complaints/:id
 * @access  Public / Authenticated
 */
export const getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      // Allow searching by MongoDB _id OR human complaintId (CIV-XXXXXX)
      const isObjectId = mongoose.Types.ObjectId.isValid(id);
      const query = isObjectId ? { $or: [{ _id: id }, { complaintId: id }] } : { complaintId: id };

      const complaint = await Complaint.findOne(query)
        .populate('citizen', 'name email phone')
        .populate('department', 'name description')
        .populate('assignedTo', 'name phone email');

      if (!complaint) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found with the specified ID.',
        });
      }

      // Fetch audit trail history
      const history = await ComplaintHistory.find({ complaint: complaint._id })
        .populate('updatedBy', 'name role')
        .sort({ createdAt: 1 });

      return res.status(200).json({
        success: true,
        data: {
          ...complaint.toObject(),
          history,
        },
      });
    } else {
      const complaint = await devStore.getComplaintById(id);
      if (!complaint) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found with the specified ID.',
        });
      }

      return res.status(200).json({
        success: true,
        data: complaint,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update complaint status (State Machine Transition)
 * @route   PATCH /api/complaints/:id/status
 * @access  Private (Admin / Staff)
 */
export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status: newStatus, remarks } = req.body;

    if (!newStatus) {
      return res.status(400).json({
        success: false,
        message: 'New status is required in request body.',
      });
    }

    const resolutionImages = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        resolutionImages.push(`/uploads/${file.filename}`);
      });
    }

    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const complaint = await Complaint.findById(id).populate('citizen', 'name email');
      if (!complaint) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found.',
        });
      }

      if (req.user.role === 'staff') {
        const staffDeptId = (req.user.department?._id || req.user.department)?.toString();
        const compDeptId = (complaint.department?._id || complaint.department)?.toString();
        const assignedToId = (complaint.assignedTo?._id || complaint.assignedTo)?.toString();

        const isAssignedToUser = assignedToId && assignedToId === req.user._id.toString();
        const isInSameDept = staffDeptId && compDeptId && staffDeptId === compDeptId;

        if (!isAssignedToUser && !isInSameDept) {
          return res.status(403).json({
            success: false,
            message: 'You can only update work orders assigned to you or within your department.',
          });
        }
        if (!['IN_PROGRESS', 'RESOLVED'].includes(newStatus)) {
          return res.status(403).json({
            success: false,
            message: 'Field staff can only mark assigned work as in progress or resolved.',
          });
        }

        // Auto-assign to claiming staff member if unassigned
        if (!complaint.assignedTo) {
          complaint.assignedTo = req.user._id;
        }
      }

      const oldStatus = complaint.status;
      complaint.status = newStatus;

      if (newStatus === 'RESOLVED') {
        complaint.resolvedAt = new Date();
        complaint.resolutionRemarks = remarks || '';
        if (resolutionImages.length > 0) {
          complaint.resolutionImages = resolutionImages;
        }
      }

      if (newStatus === 'IN_PROGRESS' && remarks) {
        complaint.resolutionRemarks = remarks;
        if (resolutionImages.length > 0) {
          complaint.resolutionImages = resolutionImages;
        }
      }

      if (newStatus === 'REJECTED') {
        complaint.rejectionReason = remarks || 'Complaint rejected by municipal authority.';
      }

      await complaint.save();

      // Log in immutable audit history
      await ComplaintHistory.create({
        complaint: complaint._id,
        oldStatus,
        newStatus,
        updatedBy: req.user._id,
        remarks: remarks || `Status updated from ${oldStatus} to ${newStatus}`,
        images: resolutionImages,
      });

      // Send citizen notification
      await Notification.create({
        recipient: complaint.citizen._id,
        complaint: complaint._id,
        title: `Complaint Status: ${newStatus}`,
        message: `Your complaint (${complaint.complaintId}) has been updated to ${newStatus}. ${remarks ? `Remarks: ${remarks}` : ''}`,
      });

      return res.status(200).json({
        success: true,
        message: `Complaint status updated to ${newStatus}`,
        data: complaint,
      });
    } else {
      const complaint = await devStore.getComplaintById(id);
      if (!complaint) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found.',
        });
      }

      if (req.user.role === 'staff') {
        const staffDeptId = (req.user.department?._id || req.user.department)?.toString();
        const compDeptId = (complaint.department?._id || complaint.department)?.toString();
        const assignedToId = (complaint.assignedTo?._id || complaint.assignedTo)?.toString();

        const isAssignedToUser = assignedToId && assignedToId === req.user._id.toString();
        const isInSameDept = staffDeptId && compDeptId && staffDeptId === compDeptId;

        if (!isAssignedToUser && !isInSameDept) {
          return res.status(403).json({
            success: false,
            message: 'You can only update work orders assigned to you or within your department.',
          });
        }
        if (!['IN_PROGRESS', 'RESOLVED'].includes(newStatus)) {
          return res.status(403).json({
            success: false,
            message: 'Field staff can only mark assigned work as in progress or resolved.',
          });
        }
      }

      const updated = await devStore.updateComplaintStatus(
        id,
        newStatus,
        req.user,
        remarks,
        resolutionImages
      );

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found.',
        });
      }

      return res.status(200).json({
        success: true,
        message: `Complaint status updated to ${newStatus}`,
        data: updated,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign complaint to department and field staff
 * @route   PATCH /api/complaints/:id/assign
 * @access  Private/Admin
 */
export const assignComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { departmentId, staffId, remarks } = req.body;

    if (!departmentId) {
      return res.status(400).json({
        success: false,
        message: 'departmentId is required for assignment',
      });
    }

    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const complaint = await Complaint.findById(id);
      if (!complaint) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found.',
        });
      }

      const department = await Department.findById(departmentId);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: 'Target department not found.',
        });
      }

      let staff = null;
      if (!staffId) {
        return res.status(400).json({
          success: false,
          message: 'Please assign this complaint to a specific field officer.',
        });
      }
      staff = await User.findById(staffId);
      if (!staff || staff.role !== 'staff' || staff.department?.toString() !== department._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Target user must be a field officer in the selected department.',
        });
      }

      const oldStatus = complaint.status;
      complaint.department = department._id;
      complaint.assignedTo = staff ? staff._id : null;
      complaint.status = 'ASSIGNED';
      await complaint.save();

      // Log in audit trail
      await ComplaintHistory.create({
        complaint: complaint._id,
        oldStatus,
        newStatus: 'ASSIGNED',
        updatedBy: req.user._id,
        remarks: remarks || `Assigned to ${department.name}${staff ? ` and field officer ${staff.name}` : ''}.`,
      });

      // Send notification to citizen
      await Notification.create({
        recipient: complaint.citizen,
        complaint: complaint._id,
        title: 'Complaint Assigned',
        message: `Your complaint (${complaint.complaintId}) has been assigned to ${department.name}.`,
      });

      // If staff assigned, notify staff
      if (staff) {
        await Notification.create({
          recipient: staff._id,
          complaint: complaint._id,
          title: 'New Work Order Assigned',
          message: `You have been assigned to resolve complaint ${complaint.complaintId} (${complaint.title}).`,
        });
      }

      const updated = await Complaint.findById(id)
        .populate('department', 'name')
        .populate('assignedTo', 'name phone');

      return res.status(200).json({
        success: true,
        message: 'Complaint successfully assigned',
        data: updated,
      });
    } else {
      if (!staffId) {
        return res.status(400).json({
          success: false,
          message: 'Please assign this complaint to a specific field officer.',
        });
      }
      const updated = await devStore.assignComplaint(
        id,
        departmentId,
        staffId,
        req.user,
        remarks
      );

      return res.status(200).json({
        success: true,
        message: 'Complaint successfully assigned',
        data: updated,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete / Cancel complaint (Citizen can cancel PENDING; Admin can delete anytime)
 * @route   DELETE /api/complaints/:id
 * @access  Private (Citizen / Admin)
 */
export const deleteComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const complaint = await Complaint.findById(id);
      if (!complaint) {
        return res.status(404).json({
          success: false,
          message: 'Complaint not found.',
        });
      }

      if (req.user.role === 'citizen') {
        if (complaint.citizen.toString() !== req.user._id.toString()) {
          return res.status(403).json({
            success: false,
            message: 'Not authorized to cancel this complaint.',
          });
        }
        if (complaint.status !== 'PENDING') {
          return res.status(400).json({
            success: false,
            message: 'Cannot cancel a complaint that is already being processed.',
          });
        }
      }

      await Complaint.findByIdAndDelete(id);
      await ComplaintHistory.deleteMany({ complaint: id });

      return res.status(200).json({
        success: true,
        message: 'Complaint removed successfully',
      });
    } else {
      await devStore.deleteComplaint(id, req.user);
      return res.status(200).json({
        success: true,
        message: 'Complaint removed successfully',
      });
    }
  } catch (error) {
    next(error);
  }
};
