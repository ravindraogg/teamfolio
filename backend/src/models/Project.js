const mongoose = require('mongoose');

const MemberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    required: true,
    trim: true
  },
  portfolioUrl: {
    type: String,
    default: ''
  },
  githubUrl: {
    type: String,
    default: ''
  },
  linkedinUrl: {
    type: String,
    default: ''
  },
  avatarUrl: {
    type: String,
    default: ''
  }
});

const ProjectSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  slug: {
    type: String,
    trim: true,
    lowercase: true,
    index: true
  },
  projectName: {
    type: String,
    required: true,
    trim: true
  },
  projectSlug: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    index: true
  },
  teamName: {
    type: String,
    required: true,
    trim: true
  },
  tagline: {
    type: String,
    required: true,
    trim: true
  },
  teamPhotoUrl: {
    type: String,
    default: ''
  },
  members: [MemberSchema],
  hackathonName: {
    type: String,
    required: true,
    trim: true
  },
  hackathonDate: {
    type: Date,
    required: true
  },
  achievement: {
    type: String,
    required: true,
    enum: ['Winner', 'Runner-up', 'Finalist', 'Top 10', 'Participant']
  },
  problemStatement: {
    type: String,
    required: true
  },
  solutionOverview: {
    type: String,
    required: true
  },
  architectureImageUrls: [{
    type: String
  }],
  demoVideoUrl: {
    type: String,
    default: ''
  },
  screenshotUrls: [{
    type: String
  }],
  githubRepoUrl: {
    type: String,
    default: ''
  },
  presentationUrl: {
    type: String,
    default: ''
  },
  techStack: {
    type: [String],
    required: true,
    index: true
  },
  qrCodeUrl: {
    type: String,
    default: ''
  },
  isPublished: {
    type: Boolean,
    default: false,
    index: true
  }
}, { timestamps: true });

ProjectSchema.index({ owner: 1, projectSlug: 1 }, { unique: true });

module.exports = mongoose.model('Project', ProjectSchema);
