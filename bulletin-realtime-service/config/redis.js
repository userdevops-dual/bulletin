const Redis = require('ioredis');

const pubClient = new Redis({
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: process.env.REDIS_PORT || 6379,
});
const subClient = pubClient.duplicate();

pubClient.on('connect', () => console.log('🚀 Redis Pub Client connected'));
subClient.on('connect', () => console.log('🚀 Redis Sub Client connected'));

module.exports = { pubClient, subClient };
