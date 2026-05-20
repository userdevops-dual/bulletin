const { Kafka } = require('kafkajs');
const redisClient = require('./redis');
const axios = require('axios');

const kafka = new Kafka({
  clientId: 'bulletin-feed-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092']
});

const consumer = kafka.consumer({ groupId: 'feed-fanout-group' });

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:4002/api/users';

const startConsumer = async () => {
    try {
        await consumer.connect();
        await consumer.subscribe({ topic: 'bulletin.posts.events', fromBeginning: false });

        console.log('📡 Kafka Consumer connected and listening to bulletin.posts.events');

        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                const event = JSON.parse(message.value.toString());
                
                if (event.event_type === 'PostCreated') {
                    const post = event.post;
                    const authorId = post.authorId;
                    
                    console.log(`Processing Fan-out for Post ${post.id} by Author ${authorId}`);
                    
                    try {
                        // 1. Fetch followers of the author from User Service
                        // In production, this would be a gRPC call.
                        const response = await axios.get(`${USER_SERVICE_URL}/${authorId}/followers`);
                        const followers = response.data.followers || [];

                        // 2. Push post ID to followers' Redis timelines
                        const pipeline = redisClient.pipeline();
                        followers.forEach(followerId => {
                            const timelineKey = `feed:user:${followerId}`;
                            // Add post ID to the list (LPUSH)
                            pipeline.lpush(timelineKey, post.id);
                            // Keep timeline capped at 800 items
                            pipeline.ltrim(timelineKey, 0, 799);
                        });

                        await pipeline.exec();
                        console.log(`✅ Successfully fanned out Post ${post.id} to ${followers.length} followers.`);
                    } catch (err) {
                        console.error(`⚠️ Failed to fan out Post ${post.id}:`, err.message);
                    }
                }
            },
        });
    } catch (err) {
        console.error('⚠️ Kafka consumer failed:', err.message);
    }
};

module.exports = { startConsumer };
