const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const PendingRegistration = require('../models/PendingRegistration');
const Account = require('../models/Account');
const emailService = require('./email.service');
const { AppError } = require('../middleware/errorHandler');

const provisionDefaultAccounts = async (userId) => {
  await Account.create([
    {
      user: userId,
      name: 'HDFC Salary Account',
      type: 'bank_account',
      balance: 0,
      initialBalance: 0,
      description: 'Primary salary credit & liquid bank reserves',
    },
    {
      user: userId,
      name: 'ICICI Emergency Savings',
      type: 'savings',
      balance: 0,
      initialBalance: 0,
      description: 'High-yield liquid savings fund',
    },
    {
      user: userId,
      name: 'Cash Reserve',
      type: 'cash',
      balance: 0,
      initialBalance: 0,
      description: 'Physical cash in hand',
    },
    {
      user: userId,
      name: 'Paytm / UPI Wallet',
      type: 'wallet',
      balance: 0,
      initialBalance: 0,
      description: 'Instant mobile payments',
    },
  ]);
};

const register = async (userData) => {
  const { confirmPassword, ...rest } = userData;

  const existingUser = await User.findOne({ email: rest.email });
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const user = await User.create(rest);
  await provisionDefaultAccounts(user._id);

  const userObj = user.toObject();
  delete userObj.password;

  return userObj;
};

const login = async (email, password) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  const userObj = user.toObject();
  delete userObj.password;

  return userObj;
};

const requestRegisterOtp = async (userData) => {
  const { name, email, password } = userData;
  const normalizedEmail = String(email).toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
  const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await PendingRegistration.findOneAndUpdate(
    { email: normalizedEmail },
    {
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      otpCode: hashedOtp,
      otpExpiresAt,
    },
    { upsert: true, new: true }
  );

  await emailService.sendOtpEmail({
    to: normalizedEmail,
    name: String(name).trim(),
    otp,
  });

  return {
    email: normalizedEmail,
    expiresInSeconds: 600,
  };
};

const verifyRegisterOtp = async (email, otp) => {
  if (!email || !otp) {
    throw new AppError('Email and 6-digit OTP are required', 400);
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const pending = await PendingRegistration.findOne({ email: normalizedEmail });

  if (!pending || pending.otpExpiresAt < new Date()) {
    throw new AppError('OTP has expired or registration session not found. Please register again.', 400);
  }

  const hashedIncoming = crypto.createHash('sha256').update(String(otp).trim()).digest('hex');
  if (hashedIncoming !== pending.otpCode) {
    throw new AppError('Invalid 6-digit OTP code', 401);
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    await PendingRegistration.deleteOne({ _id: pending._id });
    throw new AppError('Email already registered', 409);
  }

  const user = await User.create({
    name: pending.name,
    email: pending.email,
    password: pending.passwordHash,
  });

  await provisionDefaultAccounts(user._id);
  await PendingRegistration.deleteOne({ _id: pending._id });

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

const requestOtp = async (email) => {
  if (!email) {
    throw new AppError('Email is required', 400);
  }
  const normalizedEmail = String(email).toLowerCase().trim();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address', 400);
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new AppError('No account found with this email. Please create an account first.', 404);
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
  const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  await User.updateOne(
    { _id: user._id },
    { $set: { otpCode: hashedOtp, otpExpiresAt } }
  );

  await emailService.sendOtpEmail({
    to: user.email,
    name: user.name,
    otp,
  });

  return {
    email: user.email,
    expiresInSeconds: 300,
  };
};

const verifyOtp = async (email, otp) => {
  if (!email || !otp) {
    throw new AppError('Email and 6-digit OTP are required', 400);
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+otpCode +otpExpiresAt');
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.otpCode || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
    throw new AppError('OTP has expired or was not requested. Please request a new code.', 400);
  }

  const hashedIncoming = crypto.createHash('sha256').update(String(otp).trim()).digest('hex');
  if (hashedIncoming !== user.otpCode) {
    throw new AppError('Invalid 6-digit OTP code', 401);
  }

  // Clear used OTP
  await User.updateOne(
    { _id: user._id },
    { $unset: { otpCode: 1, otpExpiresAt: 1 } }
  );

  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.otpCode;
  delete userObj.otpExpiresAt;

  return userObj;
};

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });
};

module.exports = {
  register,
  requestRegisterOtp,
  verifyRegisterOtp,
  login,
  requestOtp,
  verifyOtp,
  generateToken,
  setTokenCookie,
};
