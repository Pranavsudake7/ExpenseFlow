import api from './api';

export const authService = {
  login: (data) => api.post('/auth/login', data),
  requestOtp: (email) => api.post('/auth/otp/request', { email }),
  verifyOtp: (email, otp) => api.post('/auth/otp/verify', { email, otp }),
  register: (data) => api.post('/auth/register', data),
  requestRegisterOtp: (data) => api.post('/auth/register/otp/request', data),
  verifyRegisterOtp: (email, otp) => api.post('/auth/register/otp/verify', { email, otp }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};
