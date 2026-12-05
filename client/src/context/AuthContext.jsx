import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage on application load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedInfo = localStorage.getItem('civicUserInfo');
        if (storedInfo) {
          const parsed = JSON.parse(storedInfo);
          if (parsed && parsed.token) {
            setUser(parsed);
            setToken(parsed.token);
            // Optionally refresh profile in background
            try {
              const profileRes = await authService.getProfile();
              if (profileRes.success && profileRes.data) {
                const refreshedUser = { ...parsed, ...profileRes.data };
                setUser(refreshedUser);
                localStorage.setItem('civicUserInfo', JSON.stringify(refreshedUser));
              }
            } catch (err) {
              // If token expired or invalid, clear state
              if (err.response?.status === 401) {
                localStorage.removeItem('civicUserInfo');
                setUser(null);
                setToken(null);
              }
            }
          }
        }
      } catch (e) {
        console.error('Error loading auth from localStorage:', e);
        localStorage.removeItem('civicUserInfo');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Register Citizen
  const register = async (userData) => {
    const response = await authService.register(userData);
    if (response.success && response.data) {
      setUser(response.data);
      setToken(response.data.token);
      localStorage.setItem('civicUserInfo', JSON.stringify(response.data));
    }
    return response;
  };

  // Login (Citizen, Staff, Admin)
  const login = async (credentials) => {
    const response = await authService.login(credentials);
    if (response.success && response.data) {
      setUser(response.data);
      setToken(response.data.token);
      localStorage.setItem('civicUserInfo', JSON.stringify(response.data));
    }
    return response;
  };

  // Update profile
  const updateProfile = async (updateData) => {
    const response = await authService.updateProfile(updateData);
    if (response.success && response.data) {
      const updated = { ...user, ...response.data };
      setUser(updated);
      localStorage.setItem('civicUserInfo', JSON.stringify(updated));
    }
    return response;
  };

  // Logout
  const logout = async () => {
    await authService.logout();
    setUser(null);
    setToken(null);
    localStorage.removeItem('civicUserInfo');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        register,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
