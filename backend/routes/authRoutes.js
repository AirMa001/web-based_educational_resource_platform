const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, getUsers, deleteUser, updateUser } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

// Admin Routes
router.post('/create-user', protect, authorize('ADMIN'), registerUser);
router.get('/users', protect, authorize('ADMIN'), getUsers);
router.delete('/users/:id', protect, authorize('ADMIN'), deleteUser);
router.put('/users/:id', protect, authorize('ADMIN'), updateUser);

module.exports = router;
