const express = require('express');
const http = require('http');
const cors = require('cors');
require('dotenv').config();
const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const jwt = require('jsonwebtoken');

const promBundle = require("express-prom-bundle");
const logger = require('./utils/logger');
const { pubClient, subClient } = require('./config/redis');

// Initialize Kafka Consumer later
// const { startKafkaConsumer } = require('./config/kafkaConsumer');

const app = express();
const server = http.createServer(app);

// --- Observability (Metrics & Logging) ---
const metricsMiddleware = promBundle({
    includeMethod: true,
    includePath: true,
    promClient: { collectDefaultMetrics: {} }
});
app.use(metricsMiddleware);

app.use(cors());

// Initialize Socket.io
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Setup Redis Adapter for horizontal scaling
io.adapter(createAdapter(pubClient, subClient));

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_bulletin_key_123';

// Socket.io Authentication Middleware
io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
        return next(new Error('Authentication error'));
    }
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return next(new Error('Authentication error'));
        socket.user = decoded;
        next();
    });
});

io.on('connection', (socket) => {
    logger.info(`🔌 Client connected: ${socket.user.username} (Socket ID: ${socket.id})`);

    // Join a personal room to receive direct notifications (e.g., "new follower")
    socket.join(`user:${socket.user.id}`);

    // Join rooms for specific posts to receive live likes/comments
    socket.on('join_post', (postId) => {
        socket.join(`post:${postId}`);
        logger.info(`${socket.user.username} joined room post:${postId}`);
    });

    socket.on('leave_post', (postId) => {
        socket.leave(`post:${postId}`);
    });

    socket.on('disconnect', () => {
        logger.info(`🔌 Client disconnected: ${socket.user.username}`);
    });
});

const PORT = process.env.PORT || 4006;

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'realtime-service' });
});

server.listen(PORT, async () => {
    logger.info(`⚡ Realtime WebSocket Service running on port ${PORT}`);
    
    // Pass 'io' to Kafka consumer so it can broadcast messages
    const { startKafkaConsumer } = require('./config/kafkaConsumer');
    try {
        await startKafkaConsumer(io);
        logger.info('Kafka consumer for Realtime started successfully');
    } catch (err) {
        logger.error('Failed to start Kafka consumer', err);
    }
});
