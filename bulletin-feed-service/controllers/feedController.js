const redisClient = require('../config/redis');
const { rankFeed } = require('../utils/ranker');


exports.getFollowingFeed = async (req, res) => {
    try {
        const userId = req.user.id;
        const timelineKey = `feed:user:${userId}`;

        // Get latest 50 posts from the user's timeline in Redis
        const postIds = await redisClient.lrange(timelineKey, 0, 49);

        // In a real system, you would now call the Post Service to hydrate 
        // these post IDs into full post objects before returning.
        
        res.status(200).json({
            feed: postIds,
            source: 'redis-timeline-cache'
        });
    } catch (error) {
        console.error('Error fetching following feed:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.getForYouFeed = async (req, res) => {
    try {
        const userId = req.user.id;
        const timelineKey = `feed:user:${userId}`;

        // 1. Get In-Network (Following) posts from Redis
        const followingPosts = await redisClient.lrange(timelineKey, 0, 20);

        // 2. Mocking full post objects (In reality, fetched from Post Service via postIds)
        // Here we assign dummy engagement metrics and topics to demonstrate the ranking algorithm
        const rawFeed = followingPosts.map(id => ({
            id,
            topic: 'tech', // Mock topic
            metrics: { likes: Math.floor(Math.random() * 100), reposts: Math.floor(Math.random() * 20), comments: 5 },
            createdAt: new Date(Date.now() - Math.floor(Math.random() * 100000000)).toISOString()
        }));

        const mlRecommendations = ["ml_post_999", "ml_post_888"].map(id => ({
            id,
            topic: 'sports', // Mock topic
            metrics: { likes: 500, reposts: 100, comments: 50 },
            createdAt: new Date().toISOString()
        }));

        // 3. User Interest Graph (Mock profile interests)
        const userInterests = ['tech', 'science']; 

        // 4. Blend and Rank Feed using v2 Algorithm
        const blendedFeed = [...rawFeed, ...mlRecommendations];
        const rankedFeed = rankFeed(blendedFeed, userInterests);

        res.status(200).json({
            feed: rankedFeed,
            source: 'ranked-home-mixer-v2'
        });
    } catch (error) {
        console.error('Error fetching For You feed:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
