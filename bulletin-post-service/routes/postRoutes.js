const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authMiddleware = require('../middlewares/authMiddleware');
const optionalAuth = require('../middlewares/optionalAuth');
const { postSpamLimiter } = require('../middlewares/rateLimiter');

// Optional auth for reading
router.get('/', optionalAuth, postController.getFeed);
router.get('/search', optionalAuth, postController.searchPosts);
router.get('/bookmarks', authMiddleware, postController.getBookmarks);
router.get('/user/:userId', optionalAuth, postController.getUserPosts);
router.get('/user/:userId/likes', optionalAuth, postController.getUserLikes);
router.get('/:id', optionalAuth, postController.getPost);
router.get('/:id/replies', optionalAuth, postController.getReplies);

// Auth required for writing
router.post('/', authMiddleware, postSpamLimiter, postController.createPost);
router.delete('/:id', authMiddleware, postController.deletePost);
router.post('/:id/like', authMiddleware, postController.toggleLike);
router.post('/:id/repost', authMiddleware, postController.toggleRepost);
router.post('/:id/bookmark', authMiddleware, postController.toggleBookmark);

module.exports = router;
