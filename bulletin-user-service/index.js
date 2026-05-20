const express = require('express');
const cors = require('cors');
require('dotenv').config();

const promBundle = require("express-prom-bundle");
const logger = require('./utils/logger');
const userRoutes = require('./routes/userRoutes');

// Initialize Database connection
require('./config/db');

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

const PORT = process.env.PORT || 4002;

// Routes
app.use('/api/users', userRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'user-service' });
});

app.listen(PORT, () => {
    logger.info(`👤 User Service running on port ${PORT}`);
});
