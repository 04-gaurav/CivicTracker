import bcrypt from 'bcryptjs';
import { isValidTransition } from '../validators/complaintValidator.js';

/**
 * In-Memory Development Store
 * Complete fallback engine supporting Users, Departments, Complaints,
 * History timelines, Notifications, and Feedbacks.
 */

class DevStore {
  constructor() {
    this.users = [];
    this.departments = [];
    this.complaints = [];
    this.histories = [];
    this.notifications = [];
    this.feedbacks = [];
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return;

    const hashPassword = async (plain) => {
      const salt = await bcrypt.genSalt(10);
      return await bcrypt.hash(plain, salt);
    };

    const adminHash = await hashPassword('Admin@123456');
    const staffHash = await hashPassword('Staff@123456');
    const staff2Hash = await hashPassword('Staff@123456');
    const citizenHash = await hashPassword('Citizen@123456');

    this.departments = [
      {
        _id: '67385f001111111111111111',
        name: 'Roads & Bridges Department',
        description: 'Pothole remediation, road surfacing, speed breakers, and public bridge repairs.',
        categoryHandled: ['Road Damage / Potholes', 'Public Property Damage'],
        staffMembers: ['67385f002222222222222222'],
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        _id: '67385f001111111111111112',
        name: 'Sanitation & Solid Waste Management',
        description: 'Garbage dump clearance, commercial bins, street sweeping, and door-to-door collection.',
        categoryHandled: ['Garbage Collection'],
        staffMembers: ['67385f002222222222222223'],
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        _id: '67385f001111111111111113',
        name: 'Water Supply & Sewerage Board',
        description: 'Clean drinking water distribution, pipeline leak repairs, open drains, and sewage overflow.',
        categoryHandled: ['Water Supply', 'Drainage Problems', 'Sewerage Problems'],
        staffMembers: [],
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        _id: '67385f001111111111111114',
        name: 'Electricity & Streetlighting Cell',
        description: 'Non-functional streetlights, dangling wires, transformer safety, and electrical repairs.',
        categoryHandled: ['Streetlight Issues', 'Electricity Issues'],
        staffMembers: ['67385f002222222222222224'],
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        _id: '67385f001111111111111115',
        name: 'General Civic Infrastructure & Parks',
        description: 'Encroachments, public park maintenance, and general civic infrastructure defects.',
        categoryHandled: ['Other Civic Issues'],
        staffMembers: [],
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ];

    this.users = [
      {
        _id: '67385f000000000000000001',
        name: 'Central Municipal Admin',
        email: 'admin@civictracker.gov',
        password: adminHash,
        phone: '+91 98111 22233',
        address: 'Central Municipal Headquarters, Room 101',
        role: 'admin',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        _id: '67385f002222222222222222',
        name: 'Ramesh Field Officer',
        email: 'staff@civictracker.gov',
        password: staffHash,
        phone: '+91 98222 33344',
        address: 'Municipal Ward 12 Depot',
        role: 'staff',
        department: {
          _id: '67385f001111111111111111',
          name: 'Roads & Bridges Department',
        },
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        _id: '67385f002222222222222223',
        name: 'Suresh Waste Inspector',
        email: 'suresh.staff@civictracker.gov',
        password: staff2Hash,
        phone: '+91 98222 55566',
        address: 'Sanitation Yard 4',
        role: 'staff',
        department: {
          _id: '67385f001111111111111112',
          name: 'Sanitation & Solid Waste Management',
        },
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        _id: '67385f002222222222222224',
        name: 'Vikram Electrical Engineer',
        email: 'vikram.staff@civictracker.gov',
        password: staff2Hash,
        phone: '+91 98222 77788',
        address: 'Substation 7, Tech City',
        role: 'staff',
        department: {
          _id: '67385f001111111111111114',
          name: 'Electricity & Streetlighting Cell',
        },
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        _id: '67385f003333333333333333',
        name: 'Ananya Citizen',
        email: 'citizen@civictracker.org',
        password: citizenHash,
        phone: '+91 98333 44455',
        address: 'Flat 402, Green Valley Apartments, Ward 14',
        role: 'citizen',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ];

    // Seed 2 initial complaints for immediate viewing
    const comp1Id = '67385f004444444444444441';
    this.complaints = [
      {
        _id: comp1Id,
        complaintId: 'CIV-284910',
        title: 'Deep Hazardous Pothole Near Metro Pillar 42',
        description: 'Large crater in the middle of Main Avenue causing severe traffic slowdowns and two-wheeler accidents.',
        category: 'Road Damage / Potholes',
        images: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60'],
        location: {
          address: 'Main Avenue, Near Metro Pillar 42, Ward 12',
          latitude: 28.6139,
          longitude: 77.2090,
          landmark: 'Opposite State Bank Branch',
        },
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        citizen: {
          _id: '67385f003333333333333333',
          name: 'Ananya Citizen',
          email: 'citizen@civictracker.org',
          phone: '+91 98333 44455',
        },
        department: {
          _id: '67385f001111111111111111',
          name: 'Roads & Bridges Department',
        },
        assignedTo: {
          _id: '67385f002222222222222222',
          name: 'Ramesh Field Officer',
          phone: '+91 98222 33344',
        },
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      },
      {
        _id: '67385f004444444444444442',
        complaintId: 'CIV-918230',
        title: 'Broken Streetlights on 4th Cross Road',
        description: 'Three consecutive streetlights have been completely dark for four days, creating unsafe pedestrian conditions at night.',
        category: 'Streetlight Issues',
        images: [],
        location: {
          address: '4th Cross Road, Green Valley, Ward 14',
          latitude: 28.6145,
          longitude: 77.2105,
          landmark: 'Near Children Park Gate',
        },
        status: 'PENDING',
        priority: 'MEDIUM',
        citizen: {
          _id: '67385f003333333333333333',
          name: 'Ananya Citizen',
          email: 'citizen@civictracker.org',
          phone: '+91 98333 44455',
        },
        department: null,
        assignedTo: null,
        createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      },
    ];

    // Seed audit history for comp1
    this.histories = [
      {
        _id: '67385f005555555555555551',
        complaint: comp1Id,
        oldStatus: 'SUBMITTED',
        newStatus: 'PENDING',
        updatedBy: {
          _id: '67385f003333333333333333',
          name: 'Ananya Citizen',
          role: 'citizen',
        },
        remarks: 'Complaint lodged with geotagged photo proof.',
        images: [],
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        _id: '67385f005555555555555552',
        complaint: comp1Id,
        oldStatus: 'PENDING',
        newStatus: 'ASSIGNED',
        updatedBy: {
          _id: '67385f000000000000000001',
          name: 'Central Municipal Admin',
          role: 'admin',
        },
        remarks: 'Verified defect. Routed to Roads & Bridges Department, assigned to Officer Ramesh.',
        images: [],
        createdAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
      },
      {
        _id: '67385f005555555555555553',
        complaint: comp1Id,
        oldStatus: 'ASSIGNED',
        newStatus: 'IN_PROGRESS',
        updatedBy: {
          _id: '67385f002222222222222222',
          name: 'Ramesh Field Officer',
          role: 'staff',
        },
        remarks: 'Work order accepted. Road repair team dispatched to Metro Pillar 42 with asphalt patcher.',
        images: [],
        createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      },
    ];

    this.initialized = true;
  }

  // --- USER METHODS ---
  async findUserByEmail(email) {
    await this.init();
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  async findUserById(id) {
    await this.init();
    return this.users.find((u) => u._id.toString() === id.toString());
  }

  async createUser(userData) {
    await this.init();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    let deptRef = null;
    if (userData.role === 'staff' && userData.department) {
      const foundDept = this.departments.find(
        (d) => d._id.toString() === userData.department.toString() || d.name === userData.department
      );
      if (foundDept) {
        deptRef = { _id: foundDept._id, name: foundDept.name };
      }
    }

    const newUser = {
      _id: '67385f00' + Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString(16).slice(0, 16),
      name: userData.name,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      phone: userData.phone,
      address: userData.address || '',
      role: userData.role || 'citizen',
      department: deptRef,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    if (deptRef) {
      const foundDept = this.departments.find((d) => d._id.toString() === deptRef._id.toString());
      if (foundDept && !foundDept.staffMembers.includes(newUser._id)) {
        foundDept.staffMembers.push(newUser._id);
      }
    }

    this.users.push(newUser);
    return newUser;
  }

  async getAllStaff() {
    await this.init();
    return this.users
      .filter((u) => u.role === 'staff')
      .map(({ password, ...safeUser }) => safeUser);
  }

  // --- DEPARTMENT METHODS ---
  async getDepartments(filter = {}) {
    await this.init();
    let result = [...this.departments];

    if (filter.active !== undefined) {
      result = result.filter((d) => d.isActive === filter.active);
    }
    if (filter.q) {
      const q = filter.q.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.categoryHandled.some((c) => c.toLowerCase().includes(q))
      );
    }

    return result.map((d) => {
      const staffList = this.users
        .filter((u) => d.staffMembers.includes(u._id.toString()))
        .map(({ password, ...u }) => u);

      return {
        ...d,
        staffCount: staffList.length,
        staffMembers: staffList,
      };
    });
  }

  async getDepartmentById(id) {
    await this.init();
    const dept = this.departments.find((d) => d._id.toString() === id.toString());
    if (!dept) return null;

    const staffList = this.users
      .filter((u) => dept.staffMembers.includes(u._id.toString()))
      .map(({ password, ...u }) => u);

    return {
      ...dept,
      staffCount: staffList.length,
      staffMembers: staffList,
    };
  }

  async createDepartment(data) {
    await this.init();
    const newDept = {
      _id: '67385f00' + Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString(16).slice(0, 16),
      name: data.name.trim(),
      description: data.description || '',
      categoryHandled: data.categoryHandled || [],
      staffMembers: [],
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    this.departments.push(newDept);
    return newDept;
  }

  async updateDepartment(id, data) {
    await this.init();
    const index = this.departments.findIndex((d) => d._id.toString() === id.toString());
    if (index === -1) return null;

    this.departments[index] = {
      ...this.departments[index],
      name: data.name !== undefined ? data.name.trim() : this.departments[index].name,
      description: data.description !== undefined ? data.description : this.departments[index].description,
      categoryHandled: data.categoryHandled !== undefined ? data.categoryHandled : this.departments[index].categoryHandled,
      isActive: data.isActive !== undefined ? data.isActive : this.departments[index].isActive,
      updatedAt: new Date().toISOString(),
    };

    return this.departments[index];
  }

  async deleteDepartment(id) {
    await this.init();
    const index = this.departments.findIndex((d) => d._id.toString() === id.toString());
    if (index === -1) return null;
    this.departments[index].isActive = false;
    return this.departments[index];
  }

  async assignStaffToDepartment(departmentId, staffId) {
    await this.init();
    const dept = this.departments.find((d) => d._id.toString() === departmentId.toString());
    const user = this.users.find((u) => u._id.toString() === staffId.toString());

    if (!dept || !user) return null;

    this.departments.forEach((d) => {
      d.staffMembers = d.staffMembers.filter((sId) => sId.toString() !== staffId.toString());
    });

    if (!dept.staffMembers.includes(staffId.toString())) {
      dept.staffMembers.push(staffId.toString());
    }

    user.department = {
      _id: dept._id,
      name: dept.name,
    };

    return dept;
  }

  async removeStaffFromDepartment(departmentId, staffId) {
    await this.init();
    const dept = this.departments.find((d) => d._id.toString() === departmentId.toString());
    const user = this.users.find((u) => u._id.toString() === staffId.toString());

    if (!dept) return null;

    dept.staffMembers = dept.staffMembers.filter((sId) => sId.toString() !== staffId.toString());
    if (user && user.department?._id?.toString() === departmentId.toString()) {
      user.department = null;
    }

    return dept;
  }

  // --- COMPLAINT METHODS ---
  async getComplaints(filter = {}) {
    await this.init();
    let result = [...this.complaints];

    if (filter.citizenId) {
      result = result.filter(
        (c) => (c.citizen?._id || c.citizen)?.toString() === filter.citizenId.toString()
      );
    }
    if (filter.assignedToId) {
      result = result.filter(
        (c) => (c.assignedTo?._id || c.assignedTo)?.toString() === filter.assignedToId.toString()
      );
    }
    if (filter.departmentId) {
      result = result.filter(
        (c) => (c.department?._id || c.department)?.toString() === filter.departmentId.toString()
      );
    }
    if (filter.status) {
      result = result.filter((c) => c.status === filter.status);
    }
    if (filter.category) {
      result = result.filter((c) => c.category === filter.category);
    }
    if (filter.priority) {
      result = result.filter((c) => c.priority === filter.priority);
    }
    if (filter.q) {
      const q = filter.q.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.complaintId.toLowerCase().includes(q) ||
          c.location.address.toLowerCase().includes(q)
      );
    }

    // Sort descending by createdAt
    return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async getComplaintById(id) {
    await this.init();
    const complaint = this.complaints.find(
      (c) => c._id.toString() === id.toString() || c.complaintId === id
    );
    if (!complaint) return null;

    // Fetch history records
    const history = this.histories
      .filter((h) => h.complaint.toString() === complaint._id.toString())
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    return {
      ...complaint,
      history,
    };
  }

  async createComplaint(data, user) {
    await this.init();
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const newId = '67385f00' + Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString(16).slice(0, 16);

    const complaint = {
      _id: newId,
      complaintId: `CIV-${randomSuffix}`,
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category,
      images: data.images || [],
      location: {
        address: data.location?.address || 'City Center',
        latitude: Number(data.location?.latitude) || 28.6139,
        longitude: Number(data.location?.longitude) || 77.2090,
        landmark: data.location?.landmark || '',
      },
      status: 'PENDING',
      priority: data.priority || 'MEDIUM',
      citizen: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      department: null,
      assignedTo: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.complaints.unshift(complaint);

    // Create initial audit history record
    const historyEntry = {
      _id: '67385f00' + Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString(16).slice(0, 16),
      complaint: newId,
      oldStatus: 'SUBMITTED',
      newStatus: 'PENDING',
      updatedBy: {
        _id: user._id,
        name: user.name,
        role: user.role,
      },
      remarks: 'Complaint registered by citizen with location coordinates.',
      images: data.images || [],
      createdAt: new Date().toISOString(),
    };
    this.histories.push(historyEntry);

    return complaint;
  }

  async updateComplaintStatus(id, newStatus, user, remarks = '', images = []) {
    await this.init();
    const complaint = this.complaints.find((c) => c._id.toString() === id.toString());
    if (!complaint) return null;

    const oldStatus = complaint.status;

    // Validate transition
    if (user.role === 'staff') {
      const staffAllowed = ['IN_PROGRESS', 'RESOLVED'].includes(newStatus);
      if (!staffAllowed) {
        throw new Error(`Field staff can only mark status as IN_PROGRESS or RESOLVED.`);
      }
      if (!complaint.assignedTo) {
        complaint.assignedTo = {
          _id: user._id,
          name: user.name,
          phone: user.phone || '',
        };
      }
    }

    complaint.status = newStatus;
    complaint.updatedAt = new Date().toISOString();

    if (newStatus === 'RESOLVED') {
      complaint.resolvedAt = new Date().toISOString();
      complaint.resolutionRemarks = remarks;
      complaint.resolutionImages = images || [];
    }

    if (newStatus === 'IN_PROGRESS' && remarks) {
      complaint.resolutionRemarks = remarks;
      if (images && images.length > 0) {
        complaint.resolutionImages = images;
      }
    }

    if (newStatus === 'REJECTED') {
      complaint.rejectionReason = remarks;
    }

    // Append to audit trail
    const historyEntry = {
      _id: '67385f00' + Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString(16).slice(0, 16),
      complaint: complaint._id,
      oldStatus,
      newStatus,
      updatedBy: {
        _id: user._id,
        name: user.name,
        role: user.role,
      },
      remarks: remarks || `Status transitioned from ${oldStatus} to ${newStatus}`,
      images: images || [],
      createdAt: new Date().toISOString(),
    };
    this.histories.push(historyEntry);

    // Create citizen notification
    this.notifications.push({
      _id: '67385f00' + Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString(16).slice(0, 16),
      recipient: complaint.citizen._id,
      complaint: complaint._id,
      title: `Complaint Status Updated: ${newStatus}`,
      message: `Your complaint (${complaint.complaintId}) has been updated to ${newStatus}. ${remarks ? `Remarks: ${remarks}` : ''}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    return complaint;
  }

  async assignComplaint(id, departmentId, staffId, user, remarks = '') {
    await this.init();
    const complaint = this.complaints.find((c) => c._id.toString() === id.toString());
    if (!complaint) return null;

    const dept = this.departments.find((d) => d._id.toString() === departmentId.toString());
    let staff = null;
    staff = this.users.find((u) => u._id.toString() === staffId.toString());

    if (!dept) throw new Error('Target department not found');
    if (!staff || staff.role !== 'staff' || (staff.department?._id || staff.department)?.toString() !== dept._id.toString()) {
      throw new Error('Target user must be a field officer in the selected department');
    }

    const oldStatus = complaint.status;
    const newStatus = 'ASSIGNED';

    complaint.department = {
      _id: dept._id,
      name: dept.name,
    };

    complaint.assignedTo = {
      _id: staff._id,
      name: staff.name,
      phone: staff.phone,
    };

    complaint.status = newStatus;
    complaint.updatedAt = new Date().toISOString();

    // Audit trail
    this.histories.push({
      _id: '67385f00' + Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString(16).slice(0, 16),
      complaint: complaint._id,
      oldStatus,
      newStatus,
      updatedBy: {
        _id: user._id,
        name: user.name,
        role: user.role,
      },
      remarks: remarks || `Assigned to ${dept.name}${staff ? ` and officer ${staff.name}` : ''}.`,
      images: [],
      createdAt: new Date().toISOString(),
    });

    return complaint;
  }

  async deleteComplaint(id, user) {
    await this.init();
    const index = this.complaints.findIndex((c) => c._id.toString() === id.toString());
    if (index === -1) return false;

    const complaint = this.complaints[index];

    // Citizen can only delete if it belongs to them and is PENDING
    if (user.role === 'citizen') {
      if (complaint.citizen._id.toString() !== user._id.toString()) {
        throw new Error('Not authorized to cancel this complaint');
      }
      if (complaint.status !== 'PENDING') {
        throw new Error('Cannot cancel a complaint that has already progressed beyond PENDING status');
      }
    }

    this.complaints.splice(index, 1);
    return true;
  }
}

export const devStore = new DevStore();
export default devStore;
