const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'bulletin_auth', // Using same DB for simplicity, different schema/tables in production
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
});

const initDb = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS user_profiles (
                user_id INT PRIMARY KEY,
                bio VARCHAR(255),
                avatar_url VARCHAR(255)
            );
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS follows (
                follower_id INT NOT NULL,
                followed_id INT NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (follower_id, followed_id)
            );
        `);
        console.log('✅ User Profiles & Follows tables ready');
    } catch (err) {
        console.error('⚠️ DB Initialization error:', err);
    }
};

initDb();

module.exports = pool;
