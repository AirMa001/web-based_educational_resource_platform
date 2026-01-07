import { createContext, useState, useEffect } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore user session from localStorage on application start
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const login = async (formData) => {
    try {
      const response = await API.post('/auth/login', formData);
      // Persist session so it survives page reloads
      localStorage.setItem('user', JSON.stringify(response.data));
      setUser(response.data);
      toast.success('Login successful!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const register = async (formData) => {
    try {
      const response = await API.post('/auth/register', formData);
      localStorage.setItem('user', JSON.stringify(response.data));
      setUser(response.data);
      toast.success('Registration successful!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return false;
    }
  };

  /**
   * Admin-only: Create a new Student or Lecturer account
   */
  const createUser = async (formData) => {
    try {
      await API.post('/auth/create-user', formData);
      toast.success(`${formData.role} created successfully!`);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create user');
      return false;
    }
  };
  
  /**
   * Admin-only: Fetch users filtered by role
   */
  const getUsers = async (role = '') => {
      try {
          const response = await API.get(`/auth/users?role=${role}`);
          return response.data;
      } catch (error) {
          console.error('[GetUsers Context Error]:', error);
          return [];
      }
  }

  const deleteUser = async (id) => {
      try {
          await API.delete(`/auth/users/${id}`);
          toast.success('User deleted successfully');
          return true;
      } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to delete user');
          return false;
      }
  }

  /**
   * Admin-only: Update user details (Name, Class, Dept, etc)
   */
  const updateUser = async (id, data) => {
      console.log('Syncing user update to backend:', id, data);
      try {
          await API.put(`/auth/users/${id}`, data);
          toast.success('User updated successfully');
          return true;
      } catch (error) {
          toast.error(error.response?.data?.message || 'Failed to update user');
          return false;
      }
  }

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    toast.info('Logged out');
  };

  return (
    <AuthContext.Provider value={{ 
        user, 
        login, 
        register, 
        logout, 
        createUser, 
        getUsers, 
        deleteUser, 
        updateUser, 
        loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};