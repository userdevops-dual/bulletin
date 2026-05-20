const pool = require('../config/db');

class PostModel {
    static async initSchema() {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS posts (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                author_id UUID NOT NULL,
                author_name TEXT NOT NULL,
                author_username TEXT NOT NULL,
                author_avatar_color TEXT NOT NULL,
                content TEXT NOT NULL CHECK (char_length(content) <= 500),
                media JSONB DEFAULT '[]'::jsonb,
                reply_to_id UUID REFERENCES posts(id) ON DELETE SET NULL,
                quote_post_id UUID REFERENCES posts(id) ON DELETE SET NULL,
                reply_setting TEXT DEFAULT 'EVERYONE',
                is_pinned BOOLEAN DEFAULT false,
                is_sensitive BOOLEAN DEFAULT false,
                is_hidden BOOLEAN DEFAULT false,
                is_spam BOOLEAN DEFAULT false,
                likes_count INT DEFAULT 0,
                reposts_count INT DEFAULT 0,
                replies_count INT DEFAULT 0,
                views_count INT DEFAULT 1,
                bookmarks_count INT DEFAULT 0,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );

            -- Automatically add columns for existing databases
            ALTER TABLE posts ADD COLUMN IF NOT EXISTS media JSONB DEFAULT '[]'::jsonb;
            ALTER TABLE posts ADD COLUMN IF NOT EXISTS quote_post_id UUID REFERENCES posts(id) ON DELETE SET NULL;
            ALTER TABLE posts ADD COLUMN IF NOT EXISTS reply_setting TEXT DEFAULT 'EVERYONE';
            ALTER TABLE posts ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN DEFAULT false;
            ALTER TABLE posts ADD COLUMN IF NOT EXISTS is_sensitive BOOLEAN DEFAULT false;
            ALTER TABLE posts ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT false;
            ALTER TABLE posts ADD COLUMN IF NOT EXISTS is_spam BOOLEAN DEFAULT false;

            CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_id);
            CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC);

            CREATE TABLE IF NOT EXISTS post_likes (
                post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
                user_id UUID NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                PRIMARY KEY (post_id, user_id)
            );
            CREATE TABLE IF NOT EXISTS post_reposts (
                post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
                user_id UUID NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                PRIMARY KEY (post_id, user_id)
            );
            CREATE TABLE IF NOT EXISTS post_bookmarks (
                post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
                user_id UUID NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                PRIMARY KEY (post_id, user_id)
            );
        `);
    }

    static async create({ 
        authorId, authorName, authorUsername, authorAvatarColor, 
        content, replyToId, quotePostId, media = [], replySetting = 'EVERYONE', isSensitive = false 
    }) {
        const r = await pool.query(
            `INSERT INTO posts (
                author_id, author_name, author_username, author_avatar_color, 
                content, reply_to_id, quote_post_id, media, reply_setting, is_sensitive
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10)
             RETURNING *`,
            [
                authorId, authorName, authorUsername, authorAvatarColor, 
                content, replyToId || null, quotePostId || null, 
                JSON.stringify(media), replySetting, isSensitive
            ]
        );
        return r.rows[0];
    }

    static async findById(id, requestingUserId = null) {
        const r = await pool.query(`
            SELECT p.*,
                CASE WHEN pl.user_id IS NOT NULL THEN true ELSE false END as is_liked,
                CASE WHEN pr.user_id IS NOT NULL THEN true ELSE false END as is_reposted,
                CASE WHEN pb.user_id IS NOT NULL THEN true ELSE false END as is_bookmarked
            FROM posts p
            LEFT JOIN post_likes pl ON pl.post_id = p.id AND pl.user_id = $2
            LEFT JOIN post_reposts pr ON pr.post_id = p.id AND pr.user_id = $2
            LEFT JOIN post_bookmarks pb ON pb.post_id = p.id AND pb.user_id = $2
            WHERE p.id = $1
        `, [id, requestingUserId]);
        return r.rows[0];
    }

    static async getFeed({ limit = 20, offset = 0, requestingUserId = null }) {
        const r = await pool.query(`
            SELECT p.*,
                CASE WHEN pl.user_id IS NOT NULL THEN true ELSE false END as is_liked,
                CASE WHEN pr.user_id IS NOT NULL THEN true ELSE false END as is_reposted,
                CASE WHEN pb.user_id IS NOT NULL THEN true ELSE false END as is_bookmarked
            FROM posts p
            LEFT JOIN post_likes pl ON pl.post_id = p.id AND pl.user_id = $3
            LEFT JOIN post_reposts pr ON pr.post_id = p.id AND pr.user_id = $3
            LEFT JOIN post_bookmarks pb ON pb.post_id = p.id AND pb.user_id = $3
            WHERE p.reply_to_id IS NULL
            ORDER BY p.created_at DESC
            LIMIT $1 OFFSET $2
        `, [limit, offset, requestingUserId]);
        return r.rows;
    }

    static async getByAuthor(authorId, requestingUserId = null, limit = 20, offset = 0) {
        const r = await pool.query(`
            SELECT p.*,
                CASE WHEN pl.user_id IS NOT NULL THEN true ELSE false END as is_liked,
                CASE WHEN pr.user_id IS NOT NULL THEN true ELSE false END as is_reposted,
                CASE WHEN pb.user_id IS NOT NULL THEN true ELSE false END as is_bookmarked
            FROM posts p
            LEFT JOIN post_likes pl ON pl.post_id = p.id AND pl.user_id = $2
            LEFT JOIN post_reposts pr ON pr.post_id = p.id AND pr.user_id = $2
            LEFT JOIN post_bookmarks pb ON pb.post_id = p.id AND pb.user_id = $2
            WHERE p.author_id = $1 AND p.reply_to_id IS NULL
            ORDER BY p.created_at DESC
            LIMIT $3 OFFSET $4
        `, [authorId, requestingUserId, limit, offset]);
        return r.rows;
    }

    static async getLikedByUser(userId, requestingUserId = null, limit = 20, offset = 0) {
        const r = await pool.query(`
            SELECT p.*,
                true as is_liked,
                CASE WHEN pr.user_id IS NOT NULL THEN true ELSE false END as is_reposted,
                CASE WHEN pb.user_id IS NOT NULL THEN true ELSE false END as is_bookmarked
            FROM posts p
            INNER JOIN post_likes ul ON ul.post_id = p.id AND ul.user_id = $1
            LEFT JOIN post_reposts pr ON pr.post_id = p.id AND pr.user_id = $2
            LEFT JOIN post_bookmarks pb ON pb.post_id = p.id AND pb.user_id = $2
            ORDER BY ul.created_at DESC
            LIMIT $3 OFFSET $4
        `, [userId, requestingUserId, limit, offset]);
        return r.rows;
    }

    static async getBookmarkedByUser(userId, limit = 20, offset = 0) {
        const r = await pool.query(`
            SELECT p.*, true as is_liked, true as is_bookmarked,
                CASE WHEN pr.user_id IS NOT NULL THEN true ELSE false END as is_reposted
            FROM posts p
            INNER JOIN post_bookmarks pb ON pb.post_id = p.id AND pb.user_id = $1
            LEFT JOIN post_reposts pr ON pr.post_id = p.id AND pr.user_id = $1
            ORDER BY pb.created_at DESC
            LIMIT $2 OFFSET $3
        `, [userId, limit, offset]);
        return r.rows;
    }

    static async getReplies(postId, requestingUserId = null) {
        const r = await pool.query(`
            SELECT p.*,
                CASE WHEN pl.user_id IS NOT NULL THEN true ELSE false END as is_liked,
                CASE WHEN pr.user_id IS NOT NULL THEN true ELSE false END as is_reposted
            FROM posts p
            LEFT JOIN post_likes pl ON pl.post_id = p.id AND pl.user_id = $2
            LEFT JOIN post_reposts pr ON pr.post_id = p.id AND pr.user_id = $2
            WHERE p.reply_to_id = $1
            ORDER BY p.created_at ASC
        `, [postId, requestingUserId]);
        return r.rows;
    }

    static async delete(id, authorId) {
        const r = await pool.query(
            'DELETE FROM posts WHERE id = $1 AND author_id = $2 RETURNING id',
            [id, authorId]
        );
        return r.rowCount > 0;
    }

    static async toggleLike(postId, userId) {
        const existing = await pool.query(
            'SELECT 1 FROM post_likes WHERE post_id = $1 AND user_id = $2',
            [postId, userId]
        );
        if (existing.rowCount > 0) {
            await pool.query('DELETE FROM post_likes WHERE post_id = $1 AND user_id = $2', [postId, userId]);
            await pool.query('UPDATE posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = $1', [postId]);
            return false;
        } else {
            await pool.query('INSERT INTO post_likes (post_id, user_id) VALUES ($1, $2)', [postId, userId]);
            await pool.query('UPDATE posts SET likes_count = likes_count + 1 WHERE id = $1', [postId]);
            return true;
        }
    }

    static async toggleRepost(postId, userId) {
        const existing = await pool.query(
            'SELECT 1 FROM post_reposts WHERE post_id = $1 AND user_id = $2',
            [postId, userId]
        );
        if (existing.rowCount > 0) {
            await pool.query('DELETE FROM post_reposts WHERE post_id = $1 AND user_id = $2', [postId, userId]);
            await pool.query('UPDATE posts SET reposts_count = GREATEST(reposts_count - 1, 0) WHERE id = $1', [postId]);
            return false;
        } else {
            await pool.query('INSERT INTO post_reposts (post_id, user_id) VALUES ($1, $2)', [postId, userId]);
            await pool.query('UPDATE posts SET reposts_count = reposts_count + 1 WHERE id = $1', [postId]);
            return true;
        }
    }

    static async toggleBookmark(postId, userId) {
        const existing = await pool.query(
            'SELECT 1 FROM post_bookmarks WHERE post_id = $1 AND user_id = $2',
            [postId, userId]
        );
        if (existing.rowCount > 0) {
            await pool.query('DELETE FROM post_bookmarks WHERE post_id = $1 AND user_id = $2', [postId, userId]);
            await pool.query('UPDATE posts SET bookmarks_count = GREATEST(bookmarks_count - 1, 0) WHERE id = $1', [postId]);
            return false;
        } else {
            await pool.query('INSERT INTO post_bookmarks (post_id, user_id) VALUES ($1, $2)', [postId, userId]);
            await pool.query('UPDATE posts SET bookmarks_count = bookmarks_count + 1 WHERE id = $1', [postId]);
            return true;
        }
    }

    static async search(query, requestingUserId = null, limit = 20) {
        const r = await pool.query(`
            SELECT p.*,
                CASE WHEN pl.user_id IS NOT NULL THEN true ELSE false END as is_liked,
                CASE WHEN pr.user_id IS NOT NULL THEN true ELSE false END as is_reposted
            FROM posts p
            LEFT JOIN post_likes pl ON pl.post_id = p.id AND pl.user_id = $2
            LEFT JOIN post_reposts pr ON pr.post_id = p.id AND pr.user_id = $2
            WHERE p.content ILIKE $1
            ORDER BY p.created_at DESC LIMIT $3
        `, [`%${query}%`, requestingUserId, limit]);
        return r.rows;
    }
}

module.exports = PostModel;
