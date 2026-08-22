const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

const {
  register,
  login,
  verifyLoginTwoFactor,
  refreshToken,
  logout,
  logoutAll,
  getMe,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  changePassword
} = require('../controllers/auth.controller');

const { protect } = require('../middleware/auth.middleware');
const {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateTOTP
} = require('../middleware/validation.middleware');

// Strict rate limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
  message: { success: false, message: 'Too many auth attempts. Please try again after 15 minutes.' }
});

const refreshLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  keyGenerator: (req) => req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress,
  message: { success: false, message: 'Too many refresh requests.' }
});

// Public routes
router.post('/register', authLimiter, validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);
router.post('/verify-2fa', authLimiter, verifyLoginTwoFactor);
router.post('/refresh-token', refreshLimiter, refreshToken);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.post('/logout-all', protect, logoutAll);
router.put('/change-password', protect, validateChangePassword, changePassword);

// 2FA management
router.post('/2fa/setup', protect, setupTwoFactor);
router.post('/2fa/enable', protect, validateTOTP, enableTwoFactor);
router.post('/2fa/disable', protect, disableTwoFactor);

module.exports = router;
