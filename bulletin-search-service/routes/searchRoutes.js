const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// Search posts full text (e.g., /api/search/posts?q=hello)
router.get('/posts', searchController.searchPosts);

// Search hashtags (e.g., /api/search/hashtags?tag=coding)
router.get('/hashtags', searchController.searchHashtags);

module.exports = router;
