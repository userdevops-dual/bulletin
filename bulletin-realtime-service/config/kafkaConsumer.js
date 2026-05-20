const { Kafka } = require('kafkajs');
const logger = require('../utils/logger');
const axios = require('axios');

const kafka = new Kafka({
  clientId: 'bulletin-realtime-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092']
});

// Dedicated group for real-time pushing
const consumer = kafka.consumer({ groupId: 'realtime-push-group' });

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:4002/api/users';

const startKafkaConsumer = async (io) => {
    try {
        await consumer.connect();
        // Listen to post events (and in the future: likes, comments, follows)
        await consumer.subscribe({ topic: 'bulletin.posts.events', fromBeginning: false });

        logger.info('📡 Kafka Consumer connected and listening to bulletin.posts.events for Live updates');

        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                const event = JSON.parse(message.value.toString());
                
                if (event.event_type === 'PostCreated') {
                    const post = event.post;
                    const authorId = post.authorId;
                    
                    try {
                        // 1. Fetch followers to notify them live
                        const response = await axios.get(`${USER_SERVICE_URL}/${authorId}/followers`);
                        const followers = response.data.followers || [];

                        // 2. Broadcast 'new_post_in_feed' event to all online followers
                        followers.forEach(followerId => {
                            // Emitting to specific user's room
                            io.to(`user:${followerId}`).emit('new_post_in_feed', {
                                message: 'A user you follow just posted',
                                post: post
                            });
                        });
                        logger.info(`⚡ Live broadcasted Post ${post.id} to ${followers.length} online followers`);
                    } catch (err) {
                        logger.error(`⚠️ Failed to broadcast live post ${post.id}:`, err.message);
                    }
                }
                // Here we would also handle 'PostLiked' and 'UserFollowed' events
                // e.g. if (event.event_type === 'PostLiked') { io.to(`post:${event.postId}`).emit('live_like', { count: event.newLikeCount }) }
            },
        });
    } catch (err) {
        logger.error('⚠️ Kafka consumer for Realtime failed:', err.message);
    }
};

module.exports = { startKafkaConsumer };
