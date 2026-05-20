const esClient = require('../config/elastic');
const logger = require('../utils/logger');

// Search full text in posts
exports.searchPosts = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ error: 'Query parameter "q" is required' });
        }

        const result = await esClient.search({
            index: 'posts',
            body: {
                query: {
                    match: {
                        content: {
                            query: q,
                            fuzziness: 'AUTO' // Handles typos
                        }
                    }
                },
                sort: [{ createdAt: 'desc' }]
            }
        });

        const hits = result.hits.hits.map(hit => hit._source);
        res.status(200).json({ results: hits, total: result.hits.total.value });
    } catch (error) {
        logger.error('Search Posts Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Search by Hashtag (Exact Match)
exports.searchHashtags = async (req, res) => {
    try {
        const { tag } = req.query;
        if (!tag) {
            return res.status(400).json({ error: 'Query parameter "tag" is required' });
        }

        const normalizedTag = tag.startsWith('#') ? tag.toLowerCase() : `#${tag.toLowerCase()}`;

        const result = await esClient.search({
            index: 'posts',
            body: {
                query: {
                    term: {
                        hashtags: normalizedTag
                    }
                },
                sort: [{ createdAt: 'desc' }]
            }
        });

        const hits = result.hits.hits.map(hit => hit._source);
        res.status(200).json({ results: hits, total: result.hits.total.value });
    } catch (error) {
        logger.error('Search Hashtags Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
