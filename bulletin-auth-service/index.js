const express = require('express');
const cors = require('cors');
require('dotenv').config();

const promBundle = require("express-prom-bundle");
const logger = require('./utils/logger');
const authRoutes = require('./routes/authRoutes');

const app = express();

// --- Observability (Metrics & Logging) ---
// Add Prometheus metrics middleware
const metricsMiddleware = promBundle({
    includeMethod: true,
    includePath: true,
    promClient: { collectDefaultMetrics: {} }
});
app.use(metricsMiddleware);

// Log all incoming requests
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
// Apply global IP limit to all requests
app.use(globalLimiter);

const PORT = process.env.PORT || 4001;

// Routes
app.use('/api/auth', authRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'auth-service' });
});

app.listen(PORT, () => {
    logger.info(`🛡️ Auth Service running on port ${PORT}`);
});
