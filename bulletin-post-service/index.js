const express = require('express');
const cors = require('cors');
require('dotenv').config();

const promBundle = require("express-prom-bundle");
const logger = require('./utils/logger');
const postRoutes = require('./routes/postRoutes');

// Import DB and Kafka to initialize connections
require('./config/db');
require('./config/kafka');
const PostModel = require('./models/postModel');

const app = express();

// Initialize database schema
PostModel.initSchema().then(() => {
    logger.info('✅ Post schema initialized');
}).catch(err => {
    logger.error('⚠️ Failed to initialize post schema:', err);
});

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

// --- Security, Anti-Spam & Rate Limiting ---
const botDetector = require('./middlewares/botDetector');
const { globalLimiter } = require('./middlewares/rateLimiter');

// Block bots globally
app.use(botDetector);
// Apply global IP limit
app.use(globalLimiter);

const PORT = process.env.PORT || 4003;

// Routes
app.use('/api/posts', postRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'post-service' });
});

app.listen(PORT, () => {
    logger.info(`📝 Post Service running on port ${PORT}`);
});
