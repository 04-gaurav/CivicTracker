import API from './api';

export const departmentService = {
  // Get all departments (optional filter: active=true, q=keyword)
  getDepartments: async (params = {}) => {
    const response = await API.get('/departments', { params });
    return response.data;
  },

  // Get department details by ID
  getDepartmentById: async (id) => {
    const response = await API.get(`/departments/${id}`);
    return response.data;
  },

  // Create new department (Admin only)
  createDepartment: async (data) => {
    const response = await API.post('/departments', data);
    return response.data;
  },

  // Update department (Admin only)
  updateDepartment: async (id, data) => {
    const response = await API.put(`/departments/${id}`, data);
    return response.data;
  },

  // Soft-delete / deactivate department (Admin only)
  deleteDepartment: async (id) => {
    const response = await API.delete(`/departments/${id}`);
    return response.data;
  },

  // Assign staff officer to department (Admin only)
  assignStaff: async (departmentId, staffId) => {
    const response = await API.post(`/departments/${departmentId}/staff`, { staffId });
    return response.data;
  },

  // Remove staff officer from department (Admin only)
  removeStaff: async (departmentId, staffId) => {
    const response = await API.delete(`/departments/${departmentId}/staff/${staffId}`);
    return response.data;
  },

  // Get all available staff members across municipality
  getAllStaff: async () => {
    const response = await API.get('/departments/meta/all-staff');
    return response.data;
  },
};

export default departmentService;
