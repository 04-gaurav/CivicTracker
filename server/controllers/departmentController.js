import mongoose from 'mongoose';
import Department from '../models/Department.js';
import User from '../models/User.js';
import devStore from '../services/devStore.js';

/**
 * @desc    Get all municipal departments
 * @route   GET /api/departments
 * @access  Public / Authenticated
 */
export const getDepartments = async (req, res, next) => {
  try {
    const isDBConnected = mongoose.connection.readyState === 1;
    const { active, q } = req.query;

    if (isDBConnected) {
      const query = {};
      if (active !== undefined) {
        query.isActive = active === 'true';
      }
      if (q) {
        query.$or = [
          { name: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { categoryHandled: { $regex: q, $options: 'i' } },
        ];
      }

      const departments = await Department.find(query)
        .populate('staffMembers', 'name email phone isActive')
        .sort({ createdAt: -1 });

      const departmentsWithCount = departments.map((d) => ({
        ...d.toObject(),
        staffCount: d.staffMembers.length,
      }));

      return res.status(200).json({
        success: true,
        count: departmentsWithCount.length,
        data: departmentsWithCount,
      });
    } else {
      const filter = {};
      if (active !== undefined) filter.active = active === 'true';
      if (q) filter.q = q;

      const departments = await devStore.getDepartments(filter);
      return res.status(200).json({
        success: true,
        count: departments.length,
        data: departments,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single department by ID
 * @route   GET /api/departments/:id
 * @access  Private
 */
export const getDepartmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isDBConnected = mongoose.connection.readyState === 1;

    let department;
    if (isDBConnected) {
      department = await Department.findById(id).populate(
        'staffMembers',
        'name email phone isActive createdAt'
      );
    } else {
      department = await devStore.getDepartmentById(id);
    }

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found with specified ID.',
      });
    }

    res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new municipal department
 * @route   POST /api/departments
 * @access  Private/Admin
 */
export const createDepartment = async (req, res, next) => {
  try {
    const { name, description, categoryHandled } = req.body;
    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const existing = await Department.findOne({
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `A department with the name '${name}' already exists.`,
        });
      }

      const department = await Department.create({
        name: name.trim(),
        description: description || '',
        categoryHandled: categoryHandled || [],
      });

      return res.status(201).json({
        success: true,
        message: 'Municipal department created successfully',
        data: department,
      });
    } else {
      const existing = (await devStore.getDepartments()).find(
        (d) => d.name.toLowerCase() === name.trim().toLowerCase()
      );
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `A department with the name '${name}' already exists.`,
        });
      }

      const department = await devStore.createDepartment({
        name,
        description,
        categoryHandled,
      });

      return res.status(201).json({
        success: true,
        message: 'Municipal department created successfully',
        data: department,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update department details
 * @route   PUT /api/departments/:id
 * @access  Private/Admin
 */
export const updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, categoryHandled, isActive } = req.body;
    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const department = await Department.findById(id);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: 'Department not found.',
        });
      }

      if (name && name.trim().toLowerCase() !== department.name.toLowerCase()) {
        const existing = await Department.findOne({
          name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
          _id: { $ne: id },
        });
        if (existing) {
          return res.status(400).json({
            success: false,
            message: `Another department already uses the name '${name}'.`,
          });
        }
      }

      department.name = name !== undefined ? name.trim() : department.name;
      department.description = description !== undefined ? description : department.description;
      department.categoryHandled = categoryHandled !== undefined ? categoryHandled : department.categoryHandled;
      department.isActive = isActive !== undefined ? isActive : department.isActive;

      const updated = await department.save();

      return res.status(200).json({
        success: true,
        message: 'Department updated successfully',
        data: updated,
      });
    } else {
      const updated = await devStore.updateDepartment(id, {
        name,
        description,
        categoryHandled,
        isActive,
      });

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Department not found.',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Department updated successfully',
        data: updated,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Soft-delete / Deactivate department
 * @route   DELETE /api/departments/:id
 * @access  Private/Admin
 */
export const deleteDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const department = await Department.findById(id);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: 'Department not found.',
        });
      }

      department.isActive = false;
      await department.save();

      return res.status(200).json({
        success: true,
        message: 'Department deactivated successfully',
      });
    } else {
      const deleted = await devStore.deleteDepartment(id);
      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Department not found.',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Department deactivated successfully',
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign a staff officer to a department
 * @route   POST /api/departments/:id/staff
 * @access  Private/Admin
 */
export const assignStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { staffId } = req.body;

    if (!staffId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide staffId in request body',
      });
    }

    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const department = await Department.findById(id);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: 'Department not found.',
        });
      }

      const staff = await User.findById(staffId);
      if (!staff || staff.role !== 'staff') {
        return res.status(400).json({
          success: false,
          message: 'Target user must exist and have the role of staff.',
        });
      }

      // Remove staff from old department if previously assigned
      if (staff.department && staff.department.toString() !== id) {
        await Department.findByIdAndUpdate(staff.department, {
          $pull: { staffMembers: staff._id },
        });
      }

      // Add to department's staffMembers if not already present
      if (!department.staffMembers.includes(staff._id)) {
        department.staffMembers.push(staff._id);
        await department.save();
      }

      // Update staff user record
      staff.department = department._id;
      await staff.save();

      const populatedDept = await Department.findById(id).populate(
        'staffMembers',
        'name email phone isActive'
      );

      return res.status(200).json({
        success: true,
        message: `Assigned ${staff.name} to ${department.name}`,
        data: populatedDept,
      });
    } else {
      const updatedDept = await devStore.assignStaffToDepartment(id, staffId);
      if (!updatedDept) {
        return res.status(404).json({
          success: false,
          message: 'Department or staff member not found.',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Staff officer assigned to department successfully',
        data: updatedDept,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove a staff officer from a department
 * @route   DELETE /api/departments/:id/staff/:staffId
 * @access  Private/Admin
 */
export const removeStaff = async (req, res, next) => {
  try {
    const { id, staffId } = req.params;
    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const department = await Department.findById(id);
      if (!department) {
        return res.status(404).json({
          success: false,
          message: 'Department not found.',
        });
      }

      department.staffMembers = department.staffMembers.filter(
        (sId) => sId.toString() !== staffId
      );
      await department.save();

      // Clear department reference in staff user
      await User.findByIdAndUpdate(staffId, { department: null });

      return res.status(200).json({
        success: true,
        message: 'Staff officer removed from department successfully',
      });
    } else {
      const updatedDept = await devStore.removeStaffFromDepartment(id, staffId);
      if (!updatedDept) {
        return res.status(404).json({
          success: false,
          message: 'Department not found.',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Staff officer removed from department successfully',
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all staff members across the municipality
 * @route   GET /api/departments/meta/all-staff
 * @access  Private/Admin
 */
export const getAllStaff = async (req, res, next) => {
  try {
    const isDBConnected = mongoose.connection.readyState === 1;

    if (isDBConnected) {
      const staffList = await User.find({ role: 'staff' })
        .populate('department', 'name')
        .select('-password')
        .sort({ name: 1 });

      return res.status(200).json({
        success: true,
        count: staffList.length,
        data: staffList,
      });
    } else {
      const staffList = await devStore.getAllStaff();
      return res.status(200).json({
        success: true,
        count: staffList.length,
        data: staffList,
      });
    }
  } catch (error) {
    next(error);
  }
};
