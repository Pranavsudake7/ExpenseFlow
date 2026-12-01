const catchAsync = require('../utils/catchAsync');
const { successResponse } = require('../utils/response');
const authService = require('../services/auth.service');

const generateTokenAndSetCookie = (user, statusCode, res) => {
  const token = typeof user.generateAuthToken === 'function'
    ? user.generateAuthToken()
    : authService.generateToken(user._id);

  const isProd = process.env.NODE_ENV === 'production';
  const cookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
  };

  res.cookie('token', token, cookieOptions);

  const userData = user.toObject ? user.toObject() : { ...user };
  delete userData.password;
  userData.token = token;

  return res.status(statusCode).json(
    successResponse(userData, statusCode === 201 ? 'User registered successfully' : 'Login successful')
  );
};

const register = catchAsync(async (req, res) => {
  const user = await authService.register(req.body);
  generateTokenAndSetCookie(user, 201, res);
});

const requestRegisterOtp = catchAsync(async (req, res) => {
  const result = await authService.requestRegisterOtp(req.body);
  res.status(200).json(successResponse(result, '6-digit verification OTP sent to your email'));
});

const verifyRegisterOtp = catchAsync(async (req, res) => {
  const { email, otp } = req.body;
  const user = await authService.verifyRegisterOtp(email, otp);
  generateTokenAndSetCookie(user, 201, res);
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.login(email, password);
  generateTokenAndSetCookie(user, 200, res);
});

const requestOtp = catchAsync(async (req, res) => {
  const { email } = req.body;
  const result = await authService.requestOtp(email);
  res.status(200).json(successResponse(result, '6-digit OTP generated successfully'));
});

const verifyOtp = catchAsync(async (req, res) => {
  const { email, otp } = req.body;
  const user = await authService.verifyOtp(email, otp);
  generateTokenAndSetCookie(user, 200, res);
});

const logout = catchAsync(async (req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('token', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    expires: new Date(0),
    path: '/',
  });

  res.status(200).json(successResponse(null, 'Logged out successfully'));
});

const getMe = catchAsync(async (req, res) => {
  res.status(200).json(successResponse(req.user, 'User profile retrieved'));
});

module.exports = {
  register,
  requestRegisterOtp,
  verifyRegisterOtp,
  login,
  requestOtp,
  verifyOtp,
  logout,
  getMe,
};
