// Like authMiddleware but doesn't reject if no token — just sets req.user = null
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_bulletin_key_2026';

module.exports = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        req.user = null;
        return next();
    }
    try {
        req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    } catch {
        req.user = null;
    }
    next();
};
