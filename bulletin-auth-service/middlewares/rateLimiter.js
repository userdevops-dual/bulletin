const rateLimit = require('express-rate-limit');

// 1. Global IP Throttling (Applies to all routes)
// Max 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 100, 
    message: { error: 'Too many requests from this IP, please try again after 15 minutes.' },
    standardHeaders: true, 
    legacyHeaders: false, 
});

// 2. Strict Auth Limiter (Prevents Brute Force Attacks on /login)
// Max 5 login attempts per 15 minutes per IP
const authStrictLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 5, 
    message: { error: 'Too many login attempts, please try again after 15 minutes.' },
    standardHeaders: true, 
    legacyHeaders: false, 
});

module.exports = { globalLimiter, authStrictLimiter };
