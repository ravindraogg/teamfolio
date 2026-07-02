const express = require('express');
const {
  getProjects,
  getProjectBySlug,
  getMyProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectByTeamAndProject,
  getProjectsByTeam,
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getProjects);
router.get('/slug/:slug', getProjectBySlug);
router.get('/team/:teamSlug', getProjectsByTeam);
router.get('/team/:teamSlug/:projectSlug', getProjectByTeamAndProject);

// Private routes (Owner Dashboard actions)
router.get('/my-projects', protect, getMyProjects);
router.get('/:id', protect, getProjectById);
router.post('/', protect, createProject);
router.put('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);

module.exports = router;
