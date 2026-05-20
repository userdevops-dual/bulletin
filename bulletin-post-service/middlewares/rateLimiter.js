const rateLimit = require('express-rate-limit');

// Global IP Throttling
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 100, 
    message: { error: 'Too many requests from this IP, please try again after 15 minutes.' },
    standardHeaders: true, 
    legacyHeaders: false, 
});

// Post Creation Anti-Spam (Strict Limit)
// Prevent users from spamming the timeline - Max 10 posts per 10 minutes per IP
const postSpamLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, 
    max: 10, 
    message: { error: 'You are posting too fast. Please wait before creating another post.' },
    standardHeaders: true, 
    legacyHeaders: false, 
});

module.exports = { globalLimiter, postSpamLimiter };
