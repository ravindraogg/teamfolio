const express = require('express');
const {
  signup,
  login,
  refresh,
  logout,
  githubAuthRedirect,
  githubAuthCallback,
  checkTeamSlug,
  claimTeamSlug,
  updateProfile,
} = require('../controllers/authController');
const { authLimiter, loginLimiter } = require('../middleware/rateLimiter');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Apply rate limiters to prevent brute-force and abuse
router.post('/signup', authLimiter, signup);
router.post('/login', loginLimiter, login);

// Token endpoints
router.post('/refresh', authLimiter, refresh);
router.post('/logout', logout);

// GitHub OAuth endpoints
router.get('/github', githubAuthRedirect);
router.get('/github/callback', githubAuthCallback);

// Team & User Profile management
router.get('/check-team/:slug', authLimiter, checkTeamSlug);
router.put('/claim-team', protect, authLimiter, claimTeamSlug);
router.put('/profile', protect, authLimiter, updateProfile);

module.exports = router;
