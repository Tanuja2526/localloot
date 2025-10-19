import React, { createContext, useContext, useMemo, useState, useEffect } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("localloot_token");
      const savedUser = localStorage.getItem("localloot_user");
      
      if (token && savedUser) {
        try {
          // Verify token with backend
          const response = await authAPI.getProfile();
          if (response.data.success) {
            setUser(response.data.data.user);
          } else {
            // Token invalid, clear storage
            localStorage.removeItem("localloot_token");
            localStorage.removeItem("localloot_user");
          }
        } catch (error) {
          console.error("Auth verification failed:", error);
          localStorage.removeItem("localloot_token");
          localStorage.removeItem("localloot_user");
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      
      if (response.data.success) {
        const { user: userData, token } = response.data.data;
        setUser(userData);
        localStorage.setItem("localloot_token", token);
        localStorage.setItem("localloot_user", JSON.stringify(userData));
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error("Login error:", error);
      return { 
        success: false, 
        message: error.response?.data?.message || "Login failed" 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      
      if (response.data.success) {
        const { user: newUser, token } = response.data.data;
        setUser(newUser);
        localStorage.setItem("localloot_token", token);
        localStorage.setItem("localloot_user", JSON.stringify(newUser));
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error("Registration error:", error);
      return { 
        success: false, 
        message: error.response?.data?.message || "Registration failed" 
      };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("localloot_token");
      localStorage.removeItem("localloot_user");
    }
  };

  const updateProfile = async (data) => {
    try {
      const response = await authAPI.updateProfile(data);
      
      if (response.data.success) {
        const updatedUser = response.data.data.user;
        setUser(updatedUser);
        localStorage.setItem("localloot_user", JSON.stringify(updatedUser));
        return { success: true };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error("Update profile error:", error);
      return { 
        success: false, 
        message: error.response?.data?.message || "Update failed" 
      };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await authAPI.changePassword({ currentPassword, newPassword });
      return { success: response.data.success, message: response.data.message };
    } catch (error) {
      console.error("Change password error:", error);
      return { 
        success: false, 
        message: error.response?.data?.message || "Password change failed" 
      };
    }
  };

  const value = useMemo(() => ({ 
    user, 
    loading, 
    login, 
    register, 
    logout, 
    updateProfile, 
    changePassword 
  }), [user, loading]);
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);


