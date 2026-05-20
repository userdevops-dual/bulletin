const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'bulletin_posts',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
});

const initDb = async () => {
    try {
        await pool.query('SELECT NOW()');
        console.log('📦 Connected to PostgreSQL Database');
    } catch (err) {
        console.error('⚠️ PostgreSQL connection failed.', err.message);
    }
};

initDb();

module.exports = pool;
