const express = require('express');
const cors = require('cors');
require('dotenv').config();

const promBundle = require("express-prom-bundle");
const logger = require('./utils/logger');
const searchRoutes = require('./routes/searchRoutes');
const { startIndexer } = require('./config/kafkaIndexer');

// Initialize Elasticsearch connection
require('./config/elastic');

const app = express();

// --- Observability (Metrics & Logging) ---
const metricsMiddleware = promBundle({
    includeMethod: true,
    includePath: true,
    promClient: { collectDefaultMetrics: {} }
});
app.use(metricsMiddleware);

app.use((req, res, next) => {
    logger.info(`Incoming Request: ${req.method} ${req.url}`);
    next();
});

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4005;

// Routes
app.use('/api/search', searchRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'search-service' });
});

app.listen(PORT, async () => {
    logger.info(`🔍 Search Service running on port ${PORT}`);
    
    // Start Kafka consumer in the background
    try {
        await startIndexer();
        logger.info('Kafka indexer started successfully');
    } catch (err) {
        logger.error('Failed to start Kafka indexer', err);
    }
});
