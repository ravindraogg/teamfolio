/**
 * Shared slug validation utilities for team and project slugs.
 */

const SLUG_REGEX = /^[a-zA-Z0-9_-]+$/;

const RESERVED_KEYWORDS = [
  'explore', 'dashboard', 'login', 'signup', 'api', 'profile',
  'oauth-callback', 'admin', 'settings', 'static', 'assets', 'public', 'team',
];

/**
 * Validates a slug string for allowed characters and length.
 * @param {string} slug - The slug to validate
 * @returns {{ valid: boolean, message?: string }}
 */
function validateSlug(slug) {
  if (!slug || typeof slug !== 'string') {
    return { valid: false, message: 'Team name is required' };
  }

  const normalized = slug.trim().toLowerCase();

  if (!SLUG_REGEX.test(normalized)) {
    return {
      valid: false,
      message: 'Team name can only contain alphanumeric characters, underscores (_), and hyphens (-)',
    };
  }

  if (normalized.length < 3 || normalized.length > 30) {
    return {
      valid: false,
      message: 'Team name must be between 3 and 30 characters',
    };
  }

  if (RESERVED_KEYWORDS.includes(normalized)) {
    return {
      valid: false,
      message: 'This team name is reserved and cannot be claimed',
    };
  }

  return { valid: true };
}

module.exports = {
  validateSlug,
  SLUG_REGEX,
  RESERVED_KEYWORDS,
};
