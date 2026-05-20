const botDetector = (req, res, next) => {
    const userAgent = req.headers['user-agent'];

    if (!userAgent) {
        return res.status(403).json({ error: 'Blocked: Missing User-Agent. Potential bot detected.' });
    }

    const blockedPatterns = ['curl', 'wget', 'python-requests', 'postmanruntime', 'java', 'scrapinghub', 'headless'];
    const lowerUserAgent = userAgent.toLowerCase();

    const isBot = blockedPatterns.some(pattern => lowerUserAgent.includes(pattern));

    if (isBot) {
        return res.status(403).json({ error: 'Blocked: Bot pattern detected in User-Agent.' });
    }

    next();
};

module.exports = botDetector;
