const rateLimit = require('express-rate-limit');

// Rate limiter for authentication routes (signup/login)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per `window` (every 15 mins)
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Stricter limiter for login specifically
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limiter for token refresh (automated client requests)
const tokenRefreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100, // Allow more requests for token refresh
  message: {
    success: false,
    message: 'Too many token refresh attempts. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limiter for check-team (called on keystrokes)
const checkTeamLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150, // High limit to accommodate typing/keystrokes
  message: {
    success: false,
    message: 'Too many team name checks. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limiter for profile updates & claiming team
const profileUpdateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50, // Allow up to 50 updates per 15 minutes
  message: {
    success: false,
    message: 'Too many profile update attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  authLimiter,
  loginLimiter,
  tokenRefreshLimiter,
  checkTeamLimiter,
  profileUpdateLimiter,
};
