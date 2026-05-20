const express = require('express');
const cors = require('cors');
require('dotenv').config();

const promBundle = require("express-prom-bundle");
const logger = require('./utils/logger');
const feedRoutes = require('./routes/feedRoutes');
const { startConsumer } = require('./config/kafkaConsumer');

// Initialize Redis connection
require('./config/redis');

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

const PORT = process.env.PORT || 4004;

// Routes
app.use('/api/feed', feedRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'feed-service' });
});

app.listen(PORT, async () => {
    logger.info(`🌐 Feed Service running on port ${PORT}`);
    
    // Start Kafka consumer in the background
    try {
        await startConsumer();
        logger.info('Kafka consumer started successfully');
    } catch (err) {
        logger.error('Failed to start Kafka consumer', err);
    }
});
