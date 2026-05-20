/**
 * Feed Ranking v2 Algorithm
 * 
 * Formula: FinalScore = (BaseScore + EngagementScore) / (AgeInHours + 2)^Gravity * InterestMultiplier
 */

const GRAVITY = 1.8; // Controls how fast a post decays over time

// Helper: Calculate Time Decay
const calculateTimeDecay = (createdAt) => {
    const ageInMs = Date.now() - new Date(createdAt).getTime();
    const ageInHours = ageInMs / (1000 * 60 * 60);
    return Math.pow(ageInHours + 2, GRAVITY);
};

// Helper: Calculate Engagement
const calculateEngagementScore = (likes, reposts, comments) => {
    // Weights: Comments (3x), Reposts (2x), Likes (1x)
    return (likes * 1) + (reposts * 2) + (comments * 3);
};

// Main Ranking Function
exports.rankFeed = (posts, userInterests) => {
    const rankedPosts = posts.map(post => {
        // 1. Engagement Score
        const engagementScore = calculateEngagementScore(
            post.metrics?.likes || 0,
            post.metrics?.reposts || 0,
            post.metrics?.comments || 0
        );

        // 2. Base Score (Could be author reputation, hardcoded here for demo)
        const baseScore = post.baseScore || 10;

        // 3. Time Decay (Gravity)
        const timeDecayPenalty = calculateTimeDecay(post.createdAt || Date.now());

        // 4. User Interest Graph (Machine Learning Layer simulation)
        // If the post topic matches user's interests, boost by 1.5x
        let interestMultiplier = 1.0;
        if (userInterests && post.topic && userInterests.includes(post.topic)) {
            interestMultiplier = 1.5;
        }

        // Final Calculation
        const finalScore = ((baseScore + engagementScore) / timeDecayPenalty) * interestMultiplier;

        return {
            ...post,
            rankingScore: parseFloat(finalScore.toFixed(4))
        };
    });

    // Sort descending by score
    return rankedPosts.sort((a, b) => b.rankingScore - a.rankingScore);
};
