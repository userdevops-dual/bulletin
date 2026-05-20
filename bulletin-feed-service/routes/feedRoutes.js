const express = require('express');
const router = express.Router();
const feedController = require('../controllers/feedController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/following', authMiddleware, feedController.getFollowingFeed);
router.get('/foryou', authMiddleware, feedController.getForYouFeed);

module.exports = router;
