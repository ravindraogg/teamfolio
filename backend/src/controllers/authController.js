const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');

// Zod schemas for input validation
const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  name: z.string().min(2, 'Name must be at least 2 characters long'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  avatarUrl: z.string().url('Invalid avatar URL').optional().or(z.literal('')),
});

// Token generation helpers
const generateAccessToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: '1d',
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });
};

// Set refresh token in httpOnly cookie
const setRefreshTokenCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res) => {
  try {
    const validatedData = signupSchema.parse(req.body);

    const userExists = await User.findOne({ email: validatedData.email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({
      name: validatedData.name,
      email: validatedData.email,
      password: validatedData.password,
    });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    setRefreshTokenCookie(res, refreshToken);

    return res.status(201).json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        teamSlug: user.teamSlug,
        plan: user.plan,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMsg = error.errors.map((e) => e.message).join(', ');
      return res.status(400).json({ success: false, message: errorMsg });
    }
    console.error('Signup Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// @desc    Authenticate user & get tokens
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await User.findOne({ email: validatedData.email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(validatedData.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    setRefreshTokenCookie(res, refreshToken);

    return res.json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        teamSlug: user.teamSlug,
        plan: user.plan,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMsg = error.errors.map((e) => e.message).join(', ');
      return res.status(400).json({ success: false, message: errorMsg });
    }
    console.error('Login Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
const refresh = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({ success: false, message: 'No refresh token provided' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    // Rotate refresh token
    setRefreshTokenCookie(res, newRefreshToken);

    return res.json({
      success: true,
      accessToken: newAccessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        teamSlug: user.teamSlug,
        plan: user.plan,
      },
    });
  } catch (error) {
    console.error('Refresh Token Error:', error.message);
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
};

// @desc    Logout user & clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logout = async (req, res) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });
  return res.json({ success: true, message: 'Successfully logged out' });
};

// @desc    Initiate GitHub OAuth flow
// @route   GET /api/auth/github
// @access  Public
const githubAuthRedirect = (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/github/callback`;
  const githubUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email`;
  res.redirect(githubUrl);
};

// @desc    GitHub OAuth callback handler
// @route   GET /api/auth/github/callback
// @access  Public
const githubAuthCallback = async (req, res) => {
  const { code } = req.query;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

  if (!code) {
    return res.redirect(`${frontendUrl}/login?error=OAuthCodeMissing`);
  }

  try {
    // 1. Exchange code for GitHub access token
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      console.error('GitHub token exchange error:', tokenData.error_description);
      return res.redirect(`${frontendUrl}/login?error=GitHubTokenError`);
    }

    const githubAccessToken = tokenData.access_token;

    // 2. Fetch User Profile from GitHub
    const userProfileResponse = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${githubAccessToken}`,
        'User-Agent': 'Teamfolio-App',
      },
    });

    const profile = await userProfileResponse.json();

    if (!profile.id) {
      console.error('Could not fetch user profile from GitHub');
      return res.redirect(`${frontendUrl}/login?error=GitHubProfileError`);
    }

    // 3. Fetch User Emails to find primary email if profile doesn't show it
    let email = profile.email;
    if (!email) {
      const emailResponse = await fetch('https://api.github.com/user/emails', {
        headers: {
          Authorization: `Bearer ${githubAccessToken}`,
          'User-Agent': 'Teamfolio-App',
        },
      });
      const emails = await emailResponse.json();
      if (Array.isArray(emails)) {
        const primaryEmailObj = emails.find((e) => e.primary) || emails[0];
        if (primaryEmailObj) email = primaryEmailObj.email;
      }
    }

    if (!email) {
      // Fallback email if GitHub account does not have a public or valid email address
      email = `github_${profile.id}@teamfolio.local`;
    }

    // 4. Find or Create User
    let user = await User.findOne({
      $or: [{ githubId: profile.id.toString() }, { email: email.toLowerCase() }],
    });

    if (user) {
      // Update githubId if user existed by email but didn't have githubId set yet
      if (!user.githubId) {
        user.githubId = profile.id.toString();
        await user.save();
      }
    } else {
      user = await User.create({
        name: profile.name || profile.login || 'GitHub User',
        email: email.toLowerCase(),
        githubId: profile.id.toString(),
        avatarUrl: profile.avatar_url || '',
      });
    }

    // 5. Generate and set tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    setRefreshTokenCookie(res, refreshToken);

    // Redirect to frontend OAuth callback page — token is NOT passed in URL
    // The frontend will call /api/auth/refresh using the httpOnly refresh cookie set above
    return res.redirect(`${frontendUrl}/oauth-callback`);
  } catch (error) {
    console.error('GitHub OAuth error:', error);
    return res.redirect(`${frontendUrl}/login?error=ServerError`);
  }
};

const checkTeamSlug = async (req, res) => {
  try {
    const { validateSlug } = require('../utils/validation');
    const { slug } = req.params;
    const normalizedSlug = (slug || '').trim().toLowerCase();

    const validation = validateSlug(normalizedSlug);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const existingUser = await User.findOne({ teamSlug: normalizedSlug });
    if (existingUser) {
      return res.json({ success: false, available: false, message: 'Team name is already taken' });
    }

    return res.json({ success: true, available: true, message: 'Team name is available' });
  } catch (error) {
    console.error('Check team slug error:', error);
    return res.status(500).json({ success: false, message: 'Server error checking team name availability' });
  }
};

const claimTeamSlug = async (req, res) => {
  try {
    const { teamSlug } = req.body;
    if (!teamSlug) {
      return res.status(400).json({ success: false, message: 'Team name is required' });
    }

    // Subscription: free users can only have 1 team
    const userDoc = await User.findById(req.user._id);
    if (!userDoc) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if ((userDoc.plan === 'free' || !userDoc.plan) && userDoc.teamSlug) {
      return res.status(403).json({
        success: false,
        code: 'TEAM_LIMIT_REACHED',
        message: 'Free plan allows 1 team. Upgrade to create more.',
      });
    }

    const { validateSlug } = require('../utils/validation');
    const normalizedSlug = teamSlug.trim().toLowerCase();

    const validation = validateSlug(normalizedSlug);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    // Check if taken by someone else
    const existingUser = await User.findOne({ teamSlug: normalizedSlug });
    if (existingUser && existingUser._id.toString() !== req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Team name is already taken' });
    }

    const user = await User.findById(req.user._id);
    user.teamSlug = normalizedSlug;
    await user.save();

    // Dynamically load to prevent circular dependencies
    const Project = require('../models/Project');
    const { generateAndStoreQRCode } = require('./projectController');

    // Sync all existing projects with the new teamSlug (bulk update + parallel QR)
    const projects = await Project.find({ owner: user._id });
    
    // Update slugs in bulk
    const bulkOps = projects.map((project) => {
      const projectSlug = project.projectSlug || project.slug || 'project';
      return {
        updateOne: {
          filter: { _id: project._id },
          update: {
            $set: {
              projectSlug,
              slug: `${normalizedSlug}-${projectSlug}`,
            },
          },
        },
      };
    });
    if (bulkOps.length > 0) {
      await Project.bulkWrite(bulkOps);
    }

    // Generate QR codes in parallel
    await Promise.allSettled(
      projects.map(async (project) => {
        const projectSlug = project.projectSlug || project.slug || 'project';
        try {
          const qrCodeUrl = await generateAndStoreQRCode(normalizedSlug, projectSlug);
          await Project.findByIdAndUpdate(project._id, { qrCodeUrl });
        } catch (err) {
          console.error(`Failed to update QR code for project ${project._id}:`, err);
        }
      })
    );

    return res.json({
      success: true,
      message: 'Team name claimed successfully',
      teamSlug: user.teamSlug,
        plan: user.plan,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        teamSlug: user.teamSlug,
        plan: user.plan,
      }
    });
  } catch (error) {
    console.error('Claim team slug error:', error);
    return res.status(500).json({ success: false, message: 'Server error claiming team name' });
  }
};

// @desc    Update user profile details (name, avatarUrl)
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const validatedData = updateProfileSchema.parse(req.body);
    const { name, avatarUrl } = validatedData;
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name.trim();
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl.trim();

    await user.save();

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        teamSlug: user.teamSlug,
        plan: user.plan,
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMsg = error.errors.map((e) => e.message).join(', ');
      return res.status(400).json({ success: false, message: errorMsg });
    }
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

module.exports = {
  signup,
  login,
  refresh,
  logout,
  githubAuthRedirect,
  githubAuthCallback,
  checkTeamSlug,
  claimTeamSlug,
  updateProfile,
};
