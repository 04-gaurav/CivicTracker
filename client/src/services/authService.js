import API from './api';

export const authService = {
  // Register new citizen
  register: async (userData) => {
    const response = await API.post('/auth/register', userData);
    return response.data;
  },

  // Log in user (citizen, staff, or admin)
  login: async (credentials) => {
    const response = await API.post('/auth/login', credentials);
    return response.data;
  },

  // Get current logged-in user's profile
  getProfile: async () => {
    const response = await API.get('/auth/profile');
    return response.data;
  },

  // Update profile
  updateProfile: async (data) => {
    const response = await API.put('/auth/profile', data);
    return response.data;
  },

  // Logout
  logout: async () => {
    try {
      await API.post('/auth/logout');
    } catch (e) {
      // Ignore network errors on logout
    }
  },
};

export default authService;
