const PostModel = require('../models/postModel');
const logger = require('../utils/logger');

function formatPost(p) {
    return {
        id: p.id,
        authorId: p.author_id,
        author: {
            name: p.author_name,
            handle: `@${p.author_username}`,
            avatarColor: p.author_avatar_color,
        },
        content: p.content,
        replyToId: p.reply_to_id,
        quotePostId: p.quote_post_id,
        replySetting: p.reply_setting,
        media: p.media || [],
        isSensitive: p.is_sensitive || false,
        metrics: {
            likes: p.likes_count || 0,
            reposts: p.reposts_count || 0,
            replies: p.replies_count || 0,
            views: p.views_count || 0,
            bookmarks: p.bookmarks_count || 0,
        },
        isLiked: p.is_liked || false,
        isReposted: p.is_reposted || false,
        isBookmarked: p.is_bookmarked || false,
        createdAt: p.created_at,
        timestamp: formatTimestamp(p.created_at),
    };
}

function formatTimestamp(date) {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d`;
    return `${Math.floor(days / 7)}w`;
}

// POST /api/posts
exports.createPost = async (req, res) => {
    try {
        const { content, replyToId, quotePostId, media, replySetting, isSensitive } = req.body;
        if (!content || content.trim().length === 0) {
            return res.status(400).json({ error: 'Content is required' });
        }
        if (content.length > 500) {
            return res.status(400).json({ error: 'Post cannot exceed 500 characters' });
        }

        const post = await PostModel.create({
            authorId: req.user.id,
            authorName: req.user.name || req.user.username,
            authorUsername: req.user.username,
            authorAvatarColor: req.user.avatarColor || 'from-primary/60 to-primary/20',
            content: content.trim(),
            replyToId,
            quotePostId,
            media,
            replySetting,
            isSensitive
        });

        logger.info(`Post created by ${req.user.username}: ${post.id}`);
        const formatted = formatPost(post);

        // Publish live update to Kafka broker
        try {
            const kafkaProducer = require('../config/kafka');
            if (kafkaProducer && typeof kafkaProducer.send === 'function') {
                await kafkaProducer.send({
                    topic: 'bulletin.posts.events',
                    messages: [{
                        value: JSON.stringify({
                            event_type: 'PostCreated',
                            post: formatted
                        })
                    }]
                });
                logger.info(`Kafka: Broadcasted PostCreated event for ${post.id}`);
            }
        } catch (kafkaErr) {
            logger.warn(`Kafka event not broadcasted: ${kafkaErr.message}`);
        }

        res.status(201).json({ post: formatted });
    } catch (err) {
        logger.error('createPost error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/posts?limit=20&offset=0
exports.getFeed = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;
        const userId = req.user?.id || null;

        const posts = await PostModel.getFeed({ limit, offset, requestingUserId: userId });
        res.json({ posts: posts.map(formatPost), hasMore: posts.length === limit });
    } catch (err) {
        logger.error('getFeed error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/posts/:id
exports.getPost = async (req, res) => {
    try {
        const post = await PostModel.findById(req.params.id, req.user?.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });
        res.json({ post: formatPost(post) });
    } catch (err) {
        logger.error('getPost error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// DELETE /api/posts/:id
exports.deletePost = async (req, res) => {
    try {
        const deleted = await PostModel.delete(req.params.id, req.user.id);
        if (!deleted) return res.status(403).json({ error: 'Not authorized or post not found' });
        res.json({ message: 'Post deleted' });
    } catch (err) {
        logger.error('deletePost error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// POST /api/posts/:id/like
exports.toggleLike = async (req, res) => {
    try {
        const liked = await PostModel.toggleLike(req.params.id, req.user.id);
        res.json({ liked });
    } catch (err) {
        logger.error('toggleLike error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// POST /api/posts/:id/repost
exports.toggleRepost = async (req, res) => {
    try {
        const reposted = await PostModel.toggleRepost(req.params.id, req.user.id);
        res.json({ reposted });
    } catch (err) {
        logger.error('toggleRepost error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// POST /api/posts/:id/bookmark
exports.toggleBookmark = async (req, res) => {
    try {
        const bookmarked = await PostModel.toggleBookmark(req.params.id, req.user.id);
        res.json({ bookmarked });
    } catch (err) {
        logger.error('toggleBookmark error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/posts/:id/replies
exports.getReplies = async (req, res) => {
    try {
        const replies = await PostModel.getReplies(req.params.id, req.user?.id);
        res.json({ replies: replies.map(formatPost) });
    } catch (err) {
        logger.error('getReplies error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/posts/user/:userId
exports.getUserPosts = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;
        const posts = await PostModel.getByAuthor(req.params.userId, req.user?.id, limit, offset);
        res.json({ posts: posts.map(formatPost) });
    } catch (err) {
        logger.error('getUserPosts error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/posts/user/:userId/likes
exports.getUserLikes = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;
        const posts = await PostModel.getLikedByUser(req.params.userId, req.user?.id, limit, offset);
        res.json({ posts: posts.map(formatPost) });
    } catch (err) {
        logger.error('getUserLikes error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/posts/bookmarks  (own bookmarks)
exports.getBookmarks = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;
        const posts = await PostModel.getBookmarkedByUser(req.user.id, limit, offset);
        res.json({ posts: posts.map(formatPost) });
    } catch (err) {
        logger.error('getBookmarks error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/posts/search?q=query
exports.searchPosts = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(400).json({ error: 'Query is required' });
        const posts = await PostModel.search(q, req.user?.id);
        res.json({ posts: posts.map(formatPost) });
    } catch (err) {
        logger.error('searchPosts error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
