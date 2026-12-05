import API from './api';

export const complaintService = {
  // Report new civic issue with multiple image uploads
  createComplaint: async (formData) => {
    const response = await API.post('/complaints', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get all complaints (Admin & Staff)
  getComplaints: async (params = {}) => {
    const response = await API.get('/complaints', { params });
    return response.data;
  },

  // Get current logged-in citizen's complaints
  getMyComplaints: async () => {
    const response = await API.get('/complaints/my');
    return response.data;
  },

  // Get single complaint with full timeline history
  getComplaintById: async (id) => {
    const response = await API.get(`/complaints/${id}`);
    return response.data;
  },

  // Public track complaint by human ID (e.g. CIV-284910)
  trackComplaint: async (complaintId) => {
    const response = await API.get(`/complaints/track/${complaintId}`);
    return response.data;
  },

  // Update status (Admin & Staff) with optional resolution images
  updateStatus: async (id, formData) => {
    const response = await API.patch(`/complaints/${id}/status`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Assign department and field officer (Admin)
  assignComplaint: async (id, data) => {
    const response = await API.patch(`/complaints/${id}/assign`, data);
    return response.data;
  },

  // Cancel / delete complaint
  deleteComplaint: async (id) => {
    const response = await API.delete(`/complaints/${id}`);
    return response.data;
  },
};

export default complaintService;
