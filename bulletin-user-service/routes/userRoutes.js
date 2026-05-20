const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/:id', userController.getProfile);
router.post('/:id/follow', authMiddleware, userController.followUser);
router.get('/:id/followers', userController.getFollowers);

module.exports = router;
