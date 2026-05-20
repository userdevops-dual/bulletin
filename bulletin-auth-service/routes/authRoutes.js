const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authStrictLimiter } = require('../middlewares/rateLimiter');
const authMiddleware = require('../middlewares/authMiddleware');

// Public routes
router.get('/check-username', authController.checkUsername);
router.post('/register', authStrictLimiter, authController.register);
router.post('/login', authStrictLimiter, authController.login);
router.post('/logout', authController.logout);

// Protected routes
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
