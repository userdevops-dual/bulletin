const pool = require('../config/db');

exports.getProfile = async (req, res) => {
    try {
        const userId = req.params.id;
        const result = await pool.query('SELECT * FROM user_profiles WHERE user_id = $1', [userId]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.followUser = async (req, res) => {
    try {
        const followerId = req.user.id;
        const followedId = req.params.id;

        if (followerId == followedId) {
            return res.status(400).json({ error: 'You cannot follow yourself' });
        }

        await pool.query(
            'INSERT INTO follows (follower_id, followed_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [followerId, followedId]
        );

        // TODO: In a full system, we would publish a 'UserFollowedEvent' to Kafka here
        // so the Feed Service can update the Redis timelines

        res.status(200).json({ message: `Successfully followed user ${followedId}` });
    } catch (error) {
        console.error('Error following user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.getFollowers = async (req, res) => {
    try {
        const userId = req.params.id;
        const result = await pool.query('SELECT follower_id FROM follows WHERE followed_id = $1', [userId]);
        
        const followers = result.rows.map(row => row.follower_id);
        res.status(200).json({ followers });
    } catch (error) {
        console.error('Error fetching followers:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
