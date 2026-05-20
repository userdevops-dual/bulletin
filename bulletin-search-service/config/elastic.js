const { Client } = require('@elastic/elasticsearch');

const esClient = new Client({
    node: process.env.ELASTIC_URL || 'http://localhost:9200',
    // In production with x-pack security enabled:
    // auth: { username: 'elastic', password: 'password' }
});

const initElastic = async () => {
    try {
        await esClient.ping();
        console.log('🔍 Connected to Elasticsearch');

        // Create the posts index if it doesn't exist
        const indexExists = await esClient.indices.exists({ index: 'posts' });
        if (!indexExists) {
            await esClient.indices.create({
                index: 'posts',
                body: {
                    mappings: {
                        properties: {
                            id: { type: 'keyword' },
                            authorId: { type: 'keyword' },
                            content: { type: 'text' }, // Full-text search
                            hashtags: { type: 'keyword' }, // Exact match
                            createdAt: { type: 'date' }
                        }
                    }
                }
            });
            console.log('✅ Created "posts" index in Elasticsearch');
        }
    } catch (err) {
        console.error('⚠️ Elasticsearch connection failed:', err.message);
    }
};

initElastic();

module.exports = esClient;
