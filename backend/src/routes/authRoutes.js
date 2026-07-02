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
const { authLimiter } = require('../middleware/rateLimiter');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Apply authLimiter to login and signup endpoints to prevent brute-force
router.post('/signup', authLimiter, signup);
router.post('/login', authLimiter, login);

// Token endpoints
router.post('/refresh', refresh);
router.post('/logout', logout);

// GitHub OAuth endpoints
router.get('/github', githubAuthRedirect);
router.get('/github/callback', githubAuthCallback);

// Team & User Profile management
router.get('/check-team/:slug', checkTeamSlug);
router.put('/claim-team', protect, claimTeamSlug);
router.put('/profile', protect, updateProfile);

module.exports = router;
