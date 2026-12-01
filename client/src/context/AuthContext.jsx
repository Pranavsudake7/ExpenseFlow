import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await authService.getMe();
        if (res.data && res.data.data) {
          setUser(res.data.data);
        }
      } catch (err) {
        localStorage.removeItem('expenseflow_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (credentialsOrEmail, password) => {
    try {
      const payload =
        typeof credentialsOrEmail === 'string'
          ? { email: credentialsOrEmail, password }
          : credentialsOrEmail;
      const res = await authService.login(payload);
      const userData = res.data.data;
      if (userData?.token) {
        localStorage.setItem('expenseflow_token', userData.token);
      }
      setUser(userData);
      toast.success('Logged in successfully');
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      toast.error(msg);
      throw err;
    }
  };

  const register = async (userDataOrName, email, password, confirmPassword) => {
    try {
      const payload =
        typeof userDataOrName === 'string'
          ? {
              name: userDataOrName,
              email,
              password,
              confirmPassword: confirmPassword || password,
            }
          : userDataOrName;

      // Ensure confirmPassword is always sent
      if (!payload.confirmPassword && payload.password) {
        payload.confirmPassword = payload.password;
      }

      const res = await authService.register(payload);
      const userData = res.data.data;
      if (userData?.token) {
        localStorage.setItem('expenseflow_token', userData.token);
      }
      setUser(userData);
      toast.success('Account created successfully');
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
      throw err;
    }
  };

  const requestOtp = async (email) => {
    try {
      const res = await authService.requestOtp(email);
      return res.data.data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send OTP';
      toast.error(msg);
      throw err;
    }
  };

  const loginWithOtp = async (email, otp) => {
    try {
      const res = await authService.verifyOtp(email, otp);
      const userData = res.data.data;
      if (userData?.token) {
        localStorage.setItem('expenseflow_token', userData.token);
      }
      setUser(userData);
      toast.success('OTP verified! Logged in successfully');
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'OTP verification failed';
      toast.error(msg);
      throw err;
    }
  };

  const registerWithOtp = async (email, otp) => {
    try {
      const res = await authService.verifyRegisterOtp(email, otp);
      const userData = res.data.data;
      if (userData?.token) {
        localStorage.setItem('expenseflow_token', userData.token);
      }
      setUser(userData);
      toast.success('Email verified! Account created successfully');
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'OTP verification failed';
      toast.error(msg);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      // Ignore logout network errors
    } finally {
      localStorage.removeItem('expenseflow_token');
      setUser(null);
      toast.success('Logged out');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, requestOtp, loginWithOtp, register, registerWithOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
