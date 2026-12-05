import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Department from '../models/Department.js';
import generateToken from '../utils/generateToken.js';
import devStore from '../services/devStore.js';

/**
 * @desc    Register a new Citizen, Staff, or Admin
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, role, department } = req.body;
    const isDBConnected = mongoose.connection.readyState === 1;

    const assignedRole = role && ['admin', 'staff', 'citizen'].includes(role) ? role : 'citizen';
    let assignedDepartment = null;

    if (assignedRole === 'staff' && department) {
      if (isDBConnected) {
        let deptDoc = null;
        if (mongoose.Types.ObjectId.isValid(department)) {
          deptDoc = await Department.findById(department);
        }
        if (!deptDoc) {
          deptDoc = await Department.findOne({ name: department });
        }
        if (!deptDoc && typeof department === 'string' && department.trim()) {
          deptDoc = await Department.create({
            name: department.trim(),
            description: `${department.trim()} municipal operations`,
          });
        }
        assignedDepartment = deptDoc ? deptDoc._id : null;
      } else {
        assignedDepartment = department;
      }
    }

    let userExists;
    if (isDBConnected) {
      userExists = await User.findOne({ email: email.toLowerCase() });
    } else {
      userExists = await devStore.findUserByEmail(email);
    }

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    let user;
    if (isDBConnected) {
      user = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        phone,
        address: address || '',
        role: assignedRole,
        department: assignedDepartment,
      });

      if (assignedRole === 'staff' && assignedDepartment) {
        await Department.findByIdAndUpdate(assignedDepartment, {
          $addToSet: { staffMembers: user._id },
        });
      }

      if (user.department) {
        user = await User.findById(user._id).populate('department', 'name');
      }
    } else {
      user = await devStore.createUser({
        name,
        email,
        password,
        phone,
        address: address || '',
        role: assignedRole,
        department: assignedDepartment,
      });
    }

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: `${assignedRole.charAt(0).toUpperCase() + assignedRole.slice(1)} account registered successfully`,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        department: user.department,
        createdAt: user.createdAt,
        token,
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate User & Obtain JWT Token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const isDBConnected = mongoose.connection.readyState === 1;

    let user;
    let isMatch = false;

    if (isDBConnected) {
      user = await User.findOne({ email: email.toLowerCase() }).select('+password').populate('department', 'name');
      if (user) {
        isMatch = await user.matchPassword(password);
      }
    } else {
      user = await devStore.findUserByEmail(email);
      if (user) {
        isMatch = await bcrypt.compare(password, user.password);
      }
    }

    if (!user || !isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account has been deactivated. Please contact municipal support.',
      });
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: `Signed in successfully as ${user.role}`,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        department: user.department,
        isActive: user.isActive,
        createdAt: user.createdAt,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Current Logged-in User Profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
export const getProfile = async (req, res, next) => {
  try {
    let user;
    if (mongoose.connection.readyState === 1) {
      user = await User.findById(req.user._id).populate('department', 'name description');
    } else {
      user = await devStore.findUserById(req.user._id);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    // Omit password from response
    const { password, ...safeUser } = user._doc || user;

    res.status(200).json({
      success: true,
      data: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update User Profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const isDBConnected = mongoose.connection.readyState === 1;

    let user;
    if (isDBConnected) {
      user = await User.findById(req.user._id).select('+password');
    } else {
      user = await devStore.findUserById(req.user._id);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.address = req.body.address !== undefined ? req.body.address : user.address;

    let updatedUser;
    if (isDBConnected) {
      if (req.body.newPassword) {
        if (!req.body.currentPassword) {
          return res.status(400).json({
            success: false,
            message: 'Current password is required to change password.',
          });
        }
        const isCurrentMatch = await user.matchPassword(req.body.currentPassword);
        if (!isCurrentMatch) {
          return res.status(400).json({
            success: false,
            message: 'Current password does not match.',
          });
        }
        user.password = req.body.newPassword;
      }
      updatedUser = await user.save();
    } else {
      updatedUser = user;
    }

    const token = generateToken(updatedUser._id, updatedUser.role);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        address: updatedUser.address,
        role: updatedUser.role,
        department: updatedUser.department,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout User / Session Invalidation
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User logged out successfully',
  });
};
