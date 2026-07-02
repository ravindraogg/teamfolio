const { z } = require('zod');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const Project = require('../models/Project');
const User = require('../models/User');
const { uploadToCloud } = require('../config/cloudinary');
const { catchAsync } = require('../utils/catchAsync');

// Helper to slugify text
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start
    .replace(/-+$/, '');            // Trim - from end
};

// Helper to generate unique slug
const generateUniqueSlug = async (teamName, currentProjectId = null) => {
  let baseSlug = slugify(teamName) || 'team';
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug };
    if (currentProjectId) {
      query._id = { $ne: currentProjectId };
    }
    const existing = await Project.findOne(query);
    if (!existing) {
      break;
    }
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  return slug;
};

// Helper to generate unique project slug for a given user
const generateUniqueProjectSlug = async (projectName, ownerId, currentProjectId = null) => {
  let baseSlug = slugify(projectName) || 'project';
  let projectSlug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { owner: ownerId, projectSlug };
    if (currentProjectId) {
      query._id = { $ne: currentProjectId };
    }
    const existing = await Project.findOne(query);
    if (!existing) {
      break;
    }
    projectSlug = `${baseSlug}-${counter}`;
    counter++;
  }
  return projectSlug;
};

// Helper to generate QR code image and store it
const generateAndStoreQRCode = async (teamSlug, projectSlug) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const publicUrl = teamSlug
    ? `${frontendUrl}/${teamSlug}/${projectSlug}`
    : `${frontendUrl}/team/${projectSlug}`;

  const qrIdentifier = teamSlug ? `${teamSlug}-${projectSlug}` : projectSlug;

  // Ensure local uploads folder exists for temp storage
  const tempDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  const filename = `qr-${qrIdentifier}-${Date.now()}.png`;
  const tempPath = path.join(tempDir, filename);

  try {
    // Generate QR code file locally
    await QRCode.toFile(tempPath, publicUrl, {
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      width: 300,
    });

    // Upload to Cloudinary (or move to static uploads if local fallback)
    const qrUrl = await uploadToCloud(tempPath, 'teamfolio/qrcodes');
    return qrUrl;
  } catch (error) {
    console.error('QR Code generation/upload error:', error);
    // Cleanup if temp file exists
    if (fs.existsSync(tempPath)) {
      try {
        fs.unlinkSync(tempPath);
      } catch (err) {
        console.error('Failed to cleanup temp QR file:', err);
      }
    }
    throw error;
  }
};

// Zod schema for member validation
const memberValidationSchema = z.object({
  name: z.string().min(1, 'Member name is required'),
  role: z.string().min(1, 'Member role is required'),
  portfolioUrl: z.string().url('Invalid portfolio URL').optional().or(z.literal('')),
  githubUrl: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
  linkedinUrl: z.string().url('Invalid LinkedIn URL').optional().or(z.literal('')),
  avatarUrl: z.string().url('Invalid avatar URL').optional().or(z.literal('')),
});

// Zod schema for project create/update validation
const projectValidationSchema = z.object({
  projectName: z.string().min(1, 'Project name is required'),
  teamName: z.string().min(1, 'Team name is required'),
  tagline: z.string().min(1, 'Tagline is required'),
  teamPhotoUrl: z.string().url('Invalid team photo URL').optional().or(z.literal('')),
  members: z.array(memberValidationSchema).default([]),
  hackathonName: z.string().min(1, 'Hackathon name is required'),
  hackathonDate: z.string().transform((str) => new Date(str)),
  achievement: z.enum(['Winner', 'Runner-up', 'Finalist', 'Top 10', 'Participant']),
  problemStatement: z.string().min(10, 'Problem statement is required (min 10 chars)'),
  solutionOverview: z.string().min(10, 'Solution overview is required (min 10 chars)'),
  architectureImageUrls: z.array(z.string().url('Invalid architecture image URL')).default([]),
  demoVideoUrl: z.string().url('Invalid demo video URL').optional().or(z.literal('')),
  screenshotUrls: z.array(z.string().url('Invalid screenshot URL')).default([]),
  githubRepoUrl: z.string().url('Invalid GitHub repository URL').optional().or(z.literal('')),
  presentationUrl: z.string().url('Invalid presentation URL').optional().or(z.literal('')),
  techStack: z.array(z.string()).min(1, 'Select at least one technology tag'),
  isPublished: z.boolean().default(false),
});

// @desc    Get published projects (Explore page)
// @route   GET /api/projects
// @access  Public
const getProjects = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 6;
  const skip = (page - 1) * limit;

  const query = { isPublished: true };

  // Search query (teamName or hackathonName)
  if (req.query.search) {
    const searchRegex = new RegExp(req.query.search, 'i');
    query.$or = [
      { teamName: searchRegex },
      { hackathonName: searchRegex },
    ];
  }

  // Filter by tech stack (match all or any - we match all using $all if techStack is array)
  if (req.query.techStack) {
    const tags = Array.isArray(req.query.techStack)
      ? req.query.techStack
      : req.query.techStack.split(',').map((tag) => tag.trim());
    if (tags.length > 0) {
      query.techStack = { $all: tags };
    }
  }

  // Filter by achievement
  if (req.query.achievement) {
    query.achievement = req.query.achievement;
  }

  const projects = await Project.find(query)
    .populate('owner', 'name avatarUrl teamSlug')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Project.countDocuments(query);

  return res.json({
    success: true,
    projects,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
    },
  });
});

// @desc    Get single project by slug (Public view page)
// @route   GET /api/projects/slug/:slug
// @access  Public
const getProjectBySlug = async (req, res) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug.toLowerCase() })
      .populate('owner', 'name avatarUrl email');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Check if published or user is the owner
    // If not published, and user is not owner, block it
    if (!project.isPublished) {
      // Access token checking is done dynamically in controller if token is sent
      let isOwner = false;
      if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
          const token = req.headers.authorization.split(' ')[1];
          const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
          if (project.owner._id.toString() === decoded.id) {
            isOwner = true;
          }
        } catch (e) {
          // Token failed but project is draft
        }
      }

      if (!isOwner) {
        return res.status(403).json({ success: false, message: 'This project page is currently a draft' });
      }
    }

    return res.json({ success: true, project });
  } catch (error) {
    console.error('Fetch Project By Slug Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching project details' });
  }
};

// @desc    Get user's own projects (Dashboard)
// @route   GET /api/projects/my-projects
// @access  Private
const getMyProjects = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
  const skip = (page - 1) * limit;

  const projects = await Project.find({ owner: req.user.id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Project.countDocuments({ owner: req.user.id });

  return res.json({
    success: true,
    projects,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalResults: total,
    },
  });
});

// @desc    Get user's single project by ID (Dashboard Editor)
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this project' });
    }

    return res.json({ success: true, project });
  } catch (error) {
    console.error('Get Project By ID Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving project' });
  }
};

// @desc    Create a new project (Draft)
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
  try {
    const validatedData = projectValidationSchema.parse(req.body);

    // Fetch user to check teamSlug
    const user = await User.findById(req.user._id);
    if (!user || !user.teamSlug) {
      return res.status(400).json({ success: false, message: 'Please claim a team name in your profile before creating a project.' });
    }

    // Check subscription plan limits for project creation
    const projectCount = await Project.countDocuments({ owner: req.user._id });
    if ((user.plan === 'free' || !user.plan) && projectCount >= 4) {
      return res.status(403).json({
        success: false,
        code: 'PROJECT_LIMIT_REACHED',
        message: 'Free plan allows up to 4 projects. Upgrade to add more.',
      });
    }

    // Generate unique project-level slug
    const projectSlug = await generateUniqueProjectSlug(validatedData.projectName, req.user._id);

    // Generate composite slug for backward compatibility
    const slug = `${user.teamSlug}-${projectSlug}`;

    // Generate QR code pointing to public page
    const qrCodeUrl = await generateAndStoreQRCode(user.teamSlug, projectSlug);

    const project = await Project.create({
      ...validatedData,
      projectSlug,
      slug,
      qrCodeUrl,
      owner: req.user._id,
    });

    return res.status(201).json({ success: true, project });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMsg = error.errors.map((e) => e.message).join(', ');
      return res.status(400).json({ success: false, message: errorMsg });
    }
    console.error('Create Project Error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating project' });
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Owner check
    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this project' });
    }

    const validatedData = projectValidationSchema.parse(req.body);

    // Fetch user to check teamSlug
    const user = await User.findById(req.user._id);
    if (!user || !user.teamSlug) {
      return res.status(400).json({ success: false, message: 'Please claim a team name in your profile first.' });
    }

    let projectSlug = project.projectSlug;
    
    // Generate new projectSlug if name changed
    if (validatedData.projectName.toLowerCase().trim() !== (project.projectName || '').toLowerCase().trim() || !projectSlug) {
      projectSlug = await generateUniqueProjectSlug(validatedData.projectName, req.user._id, project._id);
    }

    let slug = `${user.teamSlug}-${projectSlug}`;
    let qrCodeUrl = project.qrCodeUrl;

    // Regenerate QR Code if name changed, or slug mismatch, or missing
    if (slug !== project.slug || !qrCodeUrl) {
      qrCodeUrl = await generateAndStoreQRCode(user.teamSlug, projectSlug);
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      {
        ...validatedData,
        projectSlug,
        slug,
        qrCodeUrl,
      },
      { new: true, runValidators: true }
    );

    return res.json({ success: true, project: updatedProject });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMsg = error.errors.map((e) => e.message).join(', ');
      return res.status(400).json({ success: false, message: errorMsg });
    }
    console.error('Update Project Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating project' });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Owner check
    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this project' });
    }

    await Project.findByIdAndDelete(req.params.id);

    return res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete Project Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting project' });
  }
};

// @desc    Get single project by team slug and project slug
// @route   GET /api/projects/team/:teamSlug/:projectSlug
// @access  Public
const getProjectByTeamAndProject = async (req, res) => {
  try {
    const { teamSlug, projectSlug } = req.params;

    const user = await User.findOne({ teamSlug: teamSlug.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    const project = await Project.findOne({
      owner: user._id,
      projectSlug: projectSlug.toLowerCase()
    }).populate('owner', 'name avatarUrl email teamSlug');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Check if published or user is the owner
    if (!project.isPublished) {
      let isOwner = false;
      if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
          const token = req.headers.authorization.split(' ')[1];
          const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
          if (project.owner._id.toString() === decoded.id) {
            isOwner = true;
          }
        } catch (e) {
          // Token failed
        }
      }

      if (!isOwner) {
        return res.status(403).json({ success: false, message: 'This project page is currently a draft' });
      }
    }

    return res.json({ success: true, project });
  } catch (error) {
    console.error('Fetch Project By Team/Project Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching project details' });
  }
};

// @desc    Get all public projects of a specific team
// @route   GET /api/projects/team/:teamSlug
// @access  Public
const getProjectsByTeam = async (req, res) => {
  try {
    const { teamSlug } = req.params;

    const user = await User.findOne({ teamSlug: teamSlug.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    const projects = await Project.find({
      owner: user._id,
      isPublished: true
    }).populate('owner', 'name avatarUrl teamSlug');

    return res.json({
      success: true,
      team: {
        name: user.name,
        avatarUrl: user.avatarUrl,
        teamSlug: user.teamSlug
      },
      projects
    });
  } catch (error) {
    console.error('Fetch Projects By Team Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching team projects' });
  }
};

module.exports = {
  getProjects,
  getProjectBySlug,
  getMyProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  generateAndStoreQRCode,
  getProjectByTeamAndProject,
  getProjectsByTeam,
};
