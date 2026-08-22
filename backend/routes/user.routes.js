const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getAllUsers, toggleUserStatus } = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// All user routes require authentication
router.use(protect);

// User profile
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// Admin routes
router.get('/', authorize('admin'), getAllUsers);
router.patch('/:id/toggle-status', authorize('admin'), toggleUserStatus);

module.exports = router;
