import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize Auth State from LocalStorage
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('propspace_token');
      const savedUser = localStorage.getItem('propspace_user');
      
      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          
          // Verify with backend that the token is still valid
          const response = await api.get('/auth/profile');
          if (response.success) {
            setUser(response);
            localStorage.setItem('propspace_user', JSON.stringify(response));
          }
        } catch (error) {
          console.error('Initial profile fetch failed:', error.message);
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();

    // Listen to token expiration event
    const handleAuthExpired = () => {
      setUser(null);
    };

    window.addEventListener('auth_expired', handleAuthExpired);
    return () => {
      window.removeEventListener('auth_expired', handleAuthExpired);
    };
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.success) {
        localStorage.setItem('propspace_token', response.token);
        const userData = {
          _id: response._id,
          username: response.username,
          email: response.email,
          name: response.name,
          phone: response.phone,
          avatar: response.avatar,
        };
        localStorage.setItem('propspace_user', JSON.stringify(userData));
        setUser(userData);
        return userData;
      }
    } catch (error) {
      throw error;
    }
  };

  const register = async (username, email, password) => {
    try {
      const response = await api.post('/auth/register', { username, email, password });
      if (response.success) {
        localStorage.setItem('propspace_token', response.token);
        const userData = {
          _id: response._id,
          username: response.username,
          email: response.email,
          name: '',
          phone: '',
          avatar: '',
        };
        localStorage.setItem('propspace_user', JSON.stringify(userData));
        setUser(userData);
        return userData;
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('propspace_token');
    localStorage.removeItem('propspace_user');
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      if (response.success) {
        const updatedUser = {
          ...user,
          name: response.name,
          phone: response.phone,
          avatar: response.avatar,
        };
        localStorage.setItem('propspace_user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        return updatedUser;
      }
    } catch (error) {
      throw error;
    }
  };

  const updatePassword = async (currentPassword, newPassword) => {
    try {
      return await api.put('/auth/password', { currentPassword, newPassword });
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
