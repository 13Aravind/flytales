import { createContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { API_URL } from '../config';

// Define types
interface User {
  _id: string;
  name: string;
  email: string;
  bio: string;
  location: string;
  token: string;
  profileTags?: string[];
  bucketList?: BucketListItem[];
}

interface BucketListItem {
  _id?: string;
  name: string;
  location: string;
  completed: boolean;
}

interface UserContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUserProfile: (userData: Partial<User>) => Promise<void>;
  updateBucketList: (bucketList: BucketListItem[]) => void;
  updateProfileTags: (tags: string[]) => void;
  refreshUserProfile: () => Promise<void>;
}

const UserContext = createContext<UserContextType>({
  user: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  updateUserProfile: async () => {},
  updateBucketList: () => {},
  updateProfileTags: () => {},
  refreshUserProfile: async () => {},
});

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for user in localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      // Initialize empty arrays if not present
      setUser({
        ...userData,
        profileTags: userData.profileTags || [],
        bucketList: userData.bucketList || []
      });
    }
    setLoading(false);
  }, []);

  // Set axios default headers for auth
  useEffect(() => {
    if (user && user.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${user.token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const { data } = await axios.post(`${API_URL}/api/users/login`, {
        email,
        password,
      });
      
      // Initialize empty arrays for new fields
      const userData = {
        ...data,
        profileTags: data.profileTags || [],
        bucketList: data.bucketList || []
      };
      
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      toast.success('Login successful!');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      setLoading(true);
      await axios.post(`${API_URL}/api/users`, {
        name,
        email,
        password,
      });
      
      // Don't auto-login after registration
      toast.success('Registration successful! Please sign in to continue.');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    toast.info('You have been logged out');
  };

  const refreshUserProfile = async () => {
    if (!user) return;
    
    try {
      const { data } = await axios.get(`${API_URL}/api/users/profile`);
      
      // Update user with fresh data from backend
      const updatedUser = {
        ...data,
        token: user.token, // Preserve token
        profileTags: data.profileTags || [],
        bucketList: data.bucketList || []
      };
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Error refreshing user profile:', error);
    }
  };

  const updateUserProfile = async (userData: Partial<User>) => {
    try {
      setLoading(true);
      const { data } = await axios.put(`${API_URL}/api/users/profile`, userData);
      
      // Update user with response data
      const updatedUser = {
        ...data,
        profileTags: data.profileTags || [],
        bucketList: data.bucketList || []
      };
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateBucketList = (bucketList: BucketListItem[]) => {
    if (user) {
      const updatedUser = { ...user, bucketList };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const updateProfileTags = (tags: string[]) => {
    if (user) {
      const updatedUser = { ...user, profileTags: tags };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        updateUserProfile,
        updateBucketList,
        updateProfileTags,
        refreshUserProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;