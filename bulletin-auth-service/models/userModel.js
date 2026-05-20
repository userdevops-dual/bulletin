const pool = require('../config/db');

class UserModel {
    // --- Schema Init ---
    static async initSchema() {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                name TEXT,
                bio TEXT DEFAULT '',
                location TEXT DEFAULT '',
                website TEXT DEFAULT '',
                avatar_color TEXT DEFAULT 'from-primary/60 to-primary/20',
                followers_count INT DEFAULT 0,
                following_count INT DEFAULT 0,
                posts_count INT DEFAULT 0,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );
            CREATE TABLE IF NOT EXISTS follows (
                follower_id UUID REFERENCES users(id) ON DELETE CASCADE,
                following_id UUID REFERENCES users(id) ON DELETE CASCADE,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                PRIMARY KEY (follower_id, following_id)
            );
        `);
    }

    static async findById(id) {
        const r = await pool.query(
            'SELECT id, username, email, name, bio, location, website, avatar_color, followers_count, following_count, posts_count, created_at FROM users WHERE id = $1',
            [id]
        );
        return r.rows[0];
    }

    static async findByEmail(email) {
        const r = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        return r.rows[0];
    }

    static async findByUsername(username) {
        const r = await pool.query(
            'SELECT id, username, email, name, bio, location, website, avatar_color, followers_count, following_count, posts_count, created_at FROM users WHERE username = $1',
            [username]
        );
        return r.rows[0];
    }

    static async usernameExists(username) {
        const r = await pool.query('SELECT 1 FROM users WHERE LOWER(username) = LOWER($1)', [username]);
        return r.rowCount > 0;
    }

    static async create({ username, email, passwordHash, name, bio, location, website, avatarColor }) {
        const r = await pool.query(
            `INSERT INTO users (username, email, password_hash, name, bio, location, website, avatar_color)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING id, username, email, name, bio, location, website, avatar_color, followers_count, following_count, posts_count, created_at`,
            [username, email, passwordHash, name || username, bio || '', location || '', website || '', avatarColor || 'from-primary/60 to-primary/20']
        );
        return r.rows[0];
    }

    static async update(id, { name, bio, location, website }) {
        const r = await pool.query(
            `UPDATE users SET name = COALESCE($2, name), bio = COALESCE($3, bio), location = COALESCE($4, location), website = COALESCE($5, website)
             WHERE id = $1 RETURNING id, username, name, bio, location, website, avatar_color, followers_count, following_count, posts_count`,
            [id, name, bio, location, website]
        );
        return r.rows[0];
    }

    static async search(query, limit = 10) {
        const r = await pool.query(
            `SELECT id, username, name, bio, avatar_color, followers_count FROM users
             WHERE username ILIKE $1 OR name ILIKE $1
             ORDER BY followers_count DESC LIMIT $2`,
            [`%${query}%`, limit]
        );
        return r.rows;
    }

    static async incrementPostCount(userId) {
        await pool.query('UPDATE users SET posts_count = posts_count + 1 WHERE id = $1', [userId]);
    }

    static async decrementPostCount(userId) {
        await pool.query('UPDATE users SET posts_count = GREATEST(posts_count - 1, 0) WHERE id = $1', [userId]);
    }
}

module.exports = UserModel;
