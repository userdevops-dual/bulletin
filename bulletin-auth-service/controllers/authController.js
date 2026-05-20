const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const logger = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_bulletin_key_2026';
const JWT_EXPIRES = '7d';

const avatarColors = [
    'from-primary/60 to-primary/20',
    'from-purple-400/60 to-purple-400/20',
    'from-green-400/60 to-green-400/20',
    'from-yellow-400/60 to-yellow-400/20',
    'from-rose-400/60 to-rose-400/20',
    'from-cyan-400/60 to-cyan-400/20',
];

function makeToken(user) {
    return jwt.sign(
        { id: user.id, username: user.username, email: user.email },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES }
    );
}

function safeUser(user) {
    return {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name || user.username,
        handle: `@${user.username}`,
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || '',
        avatarColor: user.avatar_color || avatarColors[0],
        followersCount: user.followers_count || 0,
        followingCount: user.following_count || 0,
        postsCount: user.posts_count || 0,
        joinedDate: user.created_at
            ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
            : '',
    };
}

// POST /api/auth/check-username?username=xyz
exports.checkUsername = async (req, res) => {
    try {
        const { username } = req.query;
        if (!username || username.length < 3) {
            return res.status(400).json({ available: false, message: 'Username too short' });
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return res.status(400).json({ available: false, message: 'Only letters, numbers, underscores allowed' });
        }
        const exists = await UserModel.usernameExists(username);
        res.json({ available: !exists, message: exists ? 'Username taken' : 'Username available' });
    } catch (err) {
        logger.error('checkUsername error', err);
        res.status(500).json({ error: 'Server error' });
    }
};

// POST /api/auth/register
exports.register = async (req, res) => {
    try {
        const { username, email, password, name, bio, location, website } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ error: 'username, email, and password are required' });
        }
        if (username.length < 3 || username.length > 20) {
            return res.status(400).json({ error: 'Username must be 3-20 characters' });
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return res.status(400).json({ error: 'Username: only letters, numbers, underscores' });
        }
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        const usernameTaken = await UserModel.usernameExists(username);
        if (usernameTaken) {
            return res.status(409).json({ error: 'Username already taken' });
        }

        const emailUser = await UserModel.findByEmail(email);
        if (emailUser) {
            return res.status(409).json({ error: 'Email already registered' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const avatarColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

        const newUser = await UserModel.create({ username, email, passwordHash, name, bio, location, website, avatarColor });
        const token = makeToken(newUser);

        logger.info(`New user registered: ${username}`);
        res.status(201).json({ token, user: safeUser(newUser) });
    } catch (error) {
        logger.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        const user = await UserModel.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = makeToken(user);
        logger.info(`User logged in: ${user.username}`);
        res.json({ token, user: safeUser(user) });
    } catch (error) {
        logger.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /api/auth/me  (requires auth header)
exports.getMe = async (req, res) => {
    try {
        const user = await UserModel.findById(req.user.id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ user: safeUser(user) });
    } catch (error) {
        logger.error('getMe error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.logout = (req, res) => {
    // JWT is stateless — client deletes token. Add Redis blacklist here for production.
    res.json({ message: 'Logged out. Discard your token.' });
};
