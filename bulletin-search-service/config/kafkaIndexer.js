const { Kafka } = require('kafkajs');
const esClient = require('./elastic');
const logger = require('../utils/logger');

const kafka = new Kafka({
  clientId: 'bulletin-search-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092']
});

// Use a separate consumer group so Search Service gets its own copy of the events
const consumer = kafka.consumer({ groupId: 'search-indexer-group' });

// Simple regex to extract hashtags from content
const extractHashtags = (text) => {
    if (!text) return [];
    const matches = text.match(/#[\w]+/g);
    return matches ? matches.map(tag => tag.toLowerCase()) : [];
};

const startIndexer = async () => {
    try {
        await consumer.connect();
        await consumer.subscribe({ topic: 'bulletin.posts.events', fromBeginning: false });

        logger.info('📡 Kafka Indexer connected and listening to bulletin.posts.events');

        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                const event = JSON.parse(message.value.toString());
                
                if (event.event_type === 'PostCreated') {
                    const post = event.post;
                    const hashtags = extractHashtags(post.content);

                    try {
                        // Index into Elasticsearch
                        await esClient.index({
                            index: 'posts',
                            id: post.id,
                            document: {
                                id: post.id,
                                authorId: post.authorId,
                                content: post.content,
                                hashtags: hashtags,
                                createdAt: post.createdAt
                            }
                        });
                        logger.info(`✅ Indexed Post ${post.id} into Elasticsearch`);
                    } catch (err) {
                        logger.error(`⚠️ Failed to index Post ${post.id} into ES:`, err.message);
                    }
                }
            },
        });
    } catch (err) {
        logger.error('⚠️ Kafka consumer for Search failed:', err.message);
    }
};

module.exports = { startIndexer };
