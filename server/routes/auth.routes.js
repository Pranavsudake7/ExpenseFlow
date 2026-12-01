const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authLimiter } = require('../middleware/rateLimiter');
const validate = require('../validators/validate');
const { registerSchema, loginSchema } = require('../validators/auth.validator');
const { protect } = require('../middleware/auth');

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/register/otp/request', authLimiter, validate(registerSchema), authController.requestRegisterOtp);
router.post('/register/otp/verify', authLimiter, authController.verifyRegisterOtp);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/otp/request', authLimiter, authController.requestOtp);
router.post('/otp/verify', authLimiter, authController.verifyOtp);
router.post('/logout', authController.logout);
router.get('/me', protect, authController.getMe);

module.exports = router;
