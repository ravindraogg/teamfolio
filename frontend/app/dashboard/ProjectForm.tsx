'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import {
  Delete as DeleteIcon,
  CloudUpload as CloudUploadIcon,
  AddCircleOutlined as AddCircleOutlineIcon,
  NavigateNext as NavigateNextIcon,
  NavigateBefore as NavigateBeforeIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { apiFetch } from '../../utils/api';

interface Member {
  name: string;
  role: string;
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  avatarUrl?: string;
}

interface ProjectFormProps {
  projectId?: string; // If present, we are in edit mode
}

const ACHIEVEMENTS = ['Winner', 'Runner-up', 'Finalist', 'Top 10', 'Participant'];
const TECH_STACK_TAGS = ['Next.js', 'React', 'MongoDB', 'Node.js', 'FastAPI', 'Express', 'Solidity', 'Ethereum', 'IPFS', 'TensorFlow', 'IoT', 'TailwindCSS', 'MUI', 'Svelte', 'Vue.js', 'Three.js', 'PostgreSQL', 'Docker', 'Redis', 'Python'];

export default function ProjectForm({ projectId }: ProjectFormProps) {
  const router = useRouter();
  const theme = useTheme();
  const isEditMode = !!projectId;

  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Project state
  const [projectName, setProjectName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [tagline, setTagline] = useState('');
  const [teamPhotoUrl, setTeamPhotoUrl] = useState('');
  const [hackathonName, setHackathonName] = useState('');
  const [hackathonDate, setHackathonDate] = useState('');
  const [achievement, setAchievement] = useState('Participant');
  const [problemStatement, setProblemStatement] = useState('');
  const [solutionOverview, setSolutionOverview] = useState('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [githubRepoUrl, setGithubRepoUrl] = useState('');
  const [presentationUrl, setPresentationUrl] = useState('');
  const [demoVideoUrl, setDemoVideoUrl] = useState('');
  const [isPublished, setIsPublished] = useState(false);

  const [members, setMembers] = useState<Member[]>([]);
  const [architectureImageUrls, setArchitectureImageUrls] = useState<string[]>([]);
  const [screenshotUrls, setScreenshotUrls] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<string[]>(TECH_STACK_TAGS);
  const [customTagInput, setCustomTagInput] = useState('');

  const handleAddCustomTag = () => {
    const trimmed = customTagInput.trim();
    if (!trimmed) return;
    if (!allTags.includes(trimmed)) {
      setAllTags((prev) => [...prev, trimmed]);
    }
    if (!techStack.includes(trimmed)) {
      setTechStack((prev) => [...prev, trimmed]);
    }
    setCustomTagInput('');
  };

  // Temp upload loadings
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Fetch project details if in Edit Mode
  useEffect(() => {
    if (!isEditMode) return;

    const fetchProject = async () => {
      try {
        const res = await apiFetch(`/api/projects/${projectId}`);
        const data = await res.json();
        if (data.success && data.project) {
          const p = data.project;
          setProjectName(p.projectName || '');
          setTeamName(p.teamName || '');
          setTagline(p.tagline || '');
          setTeamPhotoUrl(p.teamPhotoUrl || '');
          setHackathonName(p.hackathonName || '');
          setAchievement(p.achievement || 'Participant');
          setProblemStatement(p.problemStatement || '');
          setSolutionOverview(p.solutionOverview || '');
          setTechStack(p.techStack || []);
          if (p.techStack && p.techStack.length > 0) {
            setAllTags((prev) => Array.from(new Set([...prev, ...p.techStack])));
          }
          setGithubRepoUrl(p.githubRepoUrl || '');
          setPresentationUrl(p.presentationUrl || '');
          setDemoVideoUrl(p.demoVideoUrl || '');
          setIsPublished(p.isPublished || false);
          setMembers(p.members || []);
          setArchitectureImageUrls(p.architectureImageUrls || []);
          setScreenshotUrls(p.screenshotUrls || []);

          if (p.hackathonDate) {
            // Format date to YYYY-MM-DD for input field
            const dateObj = new Date(p.hackathonDate);
            setHackathonDate(dateObj.toISOString().split('T')[0]);
          }
        } else {
          setErrorMsg('Failed to load project details.');
        }
      } catch (err) {
        console.error('Fetch edit project error:', err);
        setErrorMsg('An error occurred while loading project details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId, isEditMode]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleAddMember = () => {
    setMembers((prev) => [...prev, { name: '', role: '', portfolioUrl: '', githubUrl: '', linkedinUrl: '', avatarUrl: '' }]);
  };

  const handleRemoveMember = (index: number) => {
    setMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMemberChange = (index: number, field: keyof Member, value: string) => {
    setMembers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // Image upload handler calling backend /api/upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'teamPhoto' | 'architecture' | 'screenshot' | 'memberAvatar', memberIndex?: number) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    const uploadKey = memberIndex !== undefined ? `${target}-${memberIndex}` : target;
    setUploadingField(uploadKey);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await apiFetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (data.success && data.url) {
        // Build correct full URL if returned relative
        const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const fullUrl = data.url.startsWith('http') ? data.url : `${backendUrl}${data.url}`;

        if (target === 'teamPhoto') {
          setTeamPhotoUrl(fullUrl);
        } else if (target === 'architecture') {
          setArchitectureImageUrls((prev) => [...prev, fullUrl]);
        } else if (target === 'screenshot') {
          setScreenshotUrls((prev) => [...prev, fullUrl]);
        } else if (target === 'memberAvatar' && memberIndex !== undefined) {
          handleMemberChange(memberIndex, 'avatarUrl', fullUrl);
        }
      } else {
        setErrorMsg(data.message || 'Image upload failed.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during file upload.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleRemoveUrl = (target: 'architecture' | 'screenshot', index: number) => {
    if (target === 'architecture') {
      setArchitectureImageUrls((prev) => prev.filter((_, i) => i !== index));
    } else {
      setScreenshotUrls((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleMoveScreenshot = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === screenshotUrls.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    setScreenshotUrls((prev) => {
      const updated = [...prev];
      const temp = updated[index];
      updated[index] = updated[targetIndex];
      updated[targetIndex] = temp;
      return updated;
    });
  };

  const handleTagToggle = (tag: string) => {
    setTechStack((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Basic Validation
    if (!projectName || !teamName || !tagline || !hackathonName || !hackathonDate || !achievement || !problemStatement || !solutionOverview) {
      setErrorMsg('Please fill in all required fields in all tabs.');
      return;
    }

    if (techStack.length === 0) {
      setErrorMsg('Please select at least one technology tag in Tab 1.');
      return;
    }

    setSaving(true);

    const payload = {
      projectName,
      teamName,
      tagline,
      teamPhotoUrl,
      hackathonName,
      hackathonDate,
      achievement,
      problemStatement,
      solutionOverview,
      techStack,
      githubRepoUrl,
      presentationUrl,
      demoVideoUrl,
      isPublished,
      members,
      architectureImageUrls,
      screenshotUrls,
    };

    try {
      const endpoint = isEditMode ? `/api/projects/${projectId}` : '/api/projects';
      const method = isEditMode ? 'PUT' : 'POST';

      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setSuccessMsg(isEditMode ? 'Project updated successfully!' : 'Project created successfully!');
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      } else {
        setErrorMsg(data.message || 'Failed to save project data.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while saving the project.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', mt: 2, position: 'relative' }}>
      {/* Back Button */}
      <Box
        sx={{
          position: { md: 'absolute', xs: 'relative' },
          left: { md: -60, lg: -75, xs: 0 },
          top: { md: 0, xs: 0 },
          mb: { md: 0, xs: 3 },
          zIndex: 10,
        }}
      >
        <IconButton
          onClick={() => router.push('/dashboard')}
          sx={{
            color: theme.palette.text.secondary,
            border: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
            '&:hover': {
              backgroundColor: theme.palette.action.hover,
              color: theme.palette.primary.main,
            }
          }}
          title="Back to Dashboard"
        >
          <ArrowBackIcon />
        </IconButton>
      </Box>

      {/* Title Header */}
      <Typography variant="h4" sx={{ fontWeight: 900, mb: 3 }}>
        {isEditMode ? 'Edit Project Showcase' : 'Create Project Showcase'}
      </Typography>

      {errorMsg && (
        <Alert 
          severity="error" 
          variant="filled" 
          sx={{ mb: 4, borderRadius: 3 }}
          action={
            errorMsg.includes('Upgrade') ? (
              <Link href="/pricing" style={{ textDecoration: 'none' }}>
                <Button color="inherit" size="small" variant="outlined" sx={{ borderColor: 'rgba(255,255,255,0.5)', mt: 0.5 }}>
                  View Plans
                </Button>
              </Link>
            ) : null
          }
        >
          {errorMsg}
        </Alert>
      )}

      {successMsg && (
        <Alert severity="success" variant="filled" sx={{ mb: 4, borderRadius: 3 }}>
          {successMsg}
        </Alert>
      )}

      {/* Tabs */}
      <Card sx={{ mb: 4 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
          sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
        >
          <Tab label="1. Hackathon Details" sx={{ fontWeight: 700, py: 2 }} />
          <Tab label="2. Team Members" sx={{ fontWeight: 700, py: 2 }} />
          <Tab label="3. Problem & Solution" sx={{ fontWeight: 700, py: 2 }} />
          <Tab label="4. Media & Links" sx={{ fontWeight: 700, py: 2 }} />
        </Tabs>

        <form onSubmit={handleSubmit}>
          <Box sx={{ p: 4 }}>
            {/* TAB 1: General Hackathon Details */}
            {activeTab === 0 && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Project Name *"
                    fullWidth
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    placeholder="E.g., Quantum Ledger"
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Team Display Name *"
                    fullWidth
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    placeholder="E.g., Codex Builders"
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="One-line Tagline *"
                    fullWidth
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    placeholder="E.g., Blockchain consent network for patient record transparency"
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Hackathon Name *"
                    fullWidth
                    value={hackathonName}
                    onChange={(e) => setHackathonName(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <TextField
                    label="Hackathon Date *"
                    type="date"
                    fullWidth
                    value={hackathonDate}
                    onChange={(e) => setHackathonDate(e.target.value)}
                    slotProps={{
                      input: { sx: { borderRadius: 3 } },
                      inputLabel: { shrink: true }
                    }}
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <FormControl fullWidth required>
                    <InputLabel id="achievement-select-label">Achievement *</InputLabel>
                    <Select
                      labelId="achievement-select-label"
                      label="Achievement *"
                      value={achievement}
                      onChange={(e) => setAchievement(e.target.value)}
                      sx={{ borderRadius: 3 }}
                    >
                      {ACHIEVEMENTS.map((ach) => (
                        <MenuItem key={ach} value={ach}>
                          {ach}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Team Photo Upload */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Team / Project Banner Photo
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
                    {teamPhotoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={teamPhotoUrl}
                        alt="Team Preview"
                        style={{ width: '150px', height: '100px', objectFit: 'cover', borderRadius: '12px' }}
                      />
                    )}
                    <Button
                      component="label"
                      variant="outlined"
                      startIcon={uploadingField === 'teamPhoto' ? <CircularProgress size={16} /> : <CloudUploadIcon />}
                      disabled={uploadingField !== null}
                    >
                      {teamPhotoUrl ? 'Change Banner Image' : 'Upload Banner Image'}
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'teamPhoto')}
                      />
                    </Button>
                    <Typography variant="caption" color="text.secondary">
                      Max file size: 5MB. Formats: PNG, JPG, WEBP.
                    </Typography>
                  </Box>
                </Grid>

                {/* Technology Tags Multi-select */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Technologies Used * (Select at least one)
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, p: 2, border: `1px solid ${theme.palette.divider}`, borderRadius: 3, mb: 2 }}>
                    {allTags.map((tag) => {
                      const isSelected = techStack.includes(tag);
                      return (
                        <Chip
                          key={tag}
                          label={tag}
                          color={isSelected ? 'primary' : 'default'}
                          onClick={() => handleTagToggle(tag)}
                          sx={{ borderRadius: 2, fontWeight: 600 }}
                        />
                      );
                    })}
                  </Box>

                  {/* Add Custom Tech Tag */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 2, maxWidth: 380 }}>
                    <TextField
                      size="small"
                      placeholder="Add custom technology..."
                      value={customTagInput}
                      onChange={(e) => setCustomTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomTag();
                        }
                      }}
                      fullWidth
                    />
                    <Button
                      variant="contained"
                      onClick={handleAddCustomTag}
                      sx={{ whiteSpace: 'nowrap', fontWeight: 700 }}
                    >
                      Add Tag
                    </Button>
                  </Box>

                  <FormHelperText>Selected: {techStack.join(', ') || 'None'}</FormHelperText>
                </Grid>
              </Grid>
            )}

            {/* TAB 2: Team Members Settings */}
            {activeTab === 1 && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Project Members ({members.length})
                  </Typography>
                  <Button variant="outlined" startIcon={<AddCircleOutlineIcon />} onClick={handleAddMember}>
                    Add Member
                  </Button>
                </Box>

                {members.length === 0 && (
                  <Alert severity="info" sx={{ borderRadius: 3 }}>
                    No members listed yet. Add your team members to credit them on the showcase page.
                  </Alert>
                )}

                {members.map((member, idx) => (
                  <Card
                    key={idx}
                    sx={{
                      p: 3,
                      mb: 3,
                      background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
                      border: `1px solid ${theme.palette.divider}`,
                      boxShadow: 'none',
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                        Member #{idx + 1}
                      </Typography>
                      <IconButton color="error" onClick={() => handleRemoveMember(idx)}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>

                    <Grid container spacing={3}>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                          label="Full Name *"
                          fullWidth
                          value={member.name}
                          onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                          slotProps={{ input: { sx: { borderRadius: 3 } } }}
                          required
                        />
                      </Grid>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                          label="Role (E.g., Backend Developer) *"
                          fullWidth
                          value={member.role}
                          onChange={(e) => handleMemberChange(idx, 'role', e.target.value)}
                          slotProps={{ input: { sx: { borderRadius: 3 } } }}
                          required
                        />
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                          label="Portfolio URL"
                          fullWidth
                          value={member.portfolioUrl || ''}
                          onChange={(e) => handleMemberChange(idx, 'portfolioUrl', e.target.value)}
                          slotProps={{ input: { sx: { borderRadius: 3 } } }}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                          label="GitHub Profile URL"
                          fullWidth
                          value={member.githubUrl || ''}
                          onChange={(e) => handleMemberChange(idx, 'githubUrl', e.target.value)}
                          slotProps={{ input: { sx: { borderRadius: 3 } } }}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                          label="LinkedIn Profile URL"
                          fullWidth
                          value={member.linkedinUrl || ''}
                          onChange={(e) => handleMemberChange(idx, 'linkedinUrl', e.target.value)}
                          slotProps={{ input: { sx: { borderRadius: 3 } } }}
                        />
                      </Grid>

                      {/* Member Avatar */}
                      <Grid size={{ xs: 12 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          {member.avatarUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={member.avatarUrl}
                              alt={member.name}
                              style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '50%' }}
                            />
                          )}
                          <Button
                            component="label"
                            variant="outlined"
                            size="small"
                            startIcon={uploadingField === `memberAvatar-${idx}` ? <CircularProgress size={14} /> : <CloudUploadIcon />}
                            disabled={uploadingField !== null}
                          >
                            Upload Avatar
                            <input
                              type="file"
                              hidden
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, 'memberAvatar', idx)}
                            />
                          </Button>
                        </Box>
                      </Grid>
                    </Grid>
                  </Card>
                ))}
              </Box>
            )}

            {/* TAB 3: Problem Statement and Solution Overview */}
            {activeTab === 2 && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Problem Statement * (Markdown Supported)"
                    multiline
                    rows={8}
                    fullWidth
                    value={problemStatement}
                    onChange={(e) => setProblemStatement(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    placeholder="Describe the problem your project solves. Include statistics or user pain points."
                    helperText="Minimum 10 characters."
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Solution Overview * (Markdown Supported)"
                    multiline
                    rows={8}
                    fullWidth
                    value={solutionOverview}
                    onChange={(e) => setSolutionOverview(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    placeholder="How does your platform solve the problem? Highlight architecture choices, mechanics, and value."
                    helperText="Minimum 10 characters."
                    required
                  />
                </Grid>
              </Grid>
            )}

            {/* TAB 4: Screenshots, Diagrams, Embeds and Links */}
            {activeTab === 3 && (
              <Grid container spacing={4}>
                {/* Embed video and PDF presentation URLs */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Demo Video URL (YouTube / Loom Share URL)"
                    fullWidth
                    value={demoVideoUrl}
                    onChange={(e) => setDemoVideoUrl(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    placeholder="E.g. https://www.youtube.com/watch?v=..."
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Presentation Pitch PDF/Slide Link"
                    fullWidth
                    value={presentationUrl}
                    onChange={(e) => setPresentationUrl(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    placeholder="E.g. Link to PDF, Google Slides, etc."
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="GitHub Repository URL"
                    fullWidth
                    value={githubRepoUrl}
                    onChange={(e) => setGithubRepoUrl(e.target.value)}
                    slotProps={{ input: { sx: { borderRadius: 3 } } }}
                    placeholder="E.g. https://github.com/your-org/repo"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Divider />
                </Grid>

                {/* Architecture diagrams uploads list */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
                    System Architecture Diagrams
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                    {architectureImageUrls.map((url, index) => (
                      <Box key={index} sx={{ position: 'relative' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt="Arch diagram"
                          style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '8px' }}
                        />
                        <IconButton
                          color="error"
                          size="small"
                          sx={{ position: 'absolute', top: -10, right: -10, backgroundColor: 'rgba(0,0,0,0.5)', '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' } }}
                          onClick={() => handleRemoveUrl('architecture', index)}
                        >
                          <DeleteIcon sx={{ fontSize: 16, color: '#fff' }} />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={uploadingField === 'architecture' ? <CircularProgress size={16} /> : <CloudUploadIcon />}
                    disabled={uploadingField !== null}
                  >
                    Upload Diagram
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'architecture')}
                    />
                  </Button>
                </Grid>

                {/* Ordered Screenshots Gallery uploads */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
                    Project Screenshots Gallery (Reorder items)
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                    {screenshotUrls.map((url, index) => (
                      <Box
                        key={index}
                        sx={{
                          position: 'relative',
                          border: `1px solid ${theme.palette.divider}`,
                          borderRadius: 2,
                          p: 0.5,
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt="Screenshot"
                          style={{ width: '120px', height: '80px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 0.5, gap: 1 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleMoveScreenshot(index, 'up')}
                            disabled={index === 0}
                          >
                            <ArrowUpwardIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleMoveScreenshot(index, 'down')}
                            disabled={index === screenshotUrls.length - 1}
                          >
                            <ArrowDownwardIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemoveUrl('screenshot', index)}
                          >
                            <DeleteIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={uploadingField === 'screenshot' ? <CircularProgress size={16} /> : <CloudUploadIcon />}
                    disabled={uploadingField !== null}
                  >
                    Upload Screenshot
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'screenshot')}
                    />
                  </Button>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Divider />
                </Grid>

                {/* Draft vs Published toggle */}
                <Grid size={{ xs: 12 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={isPublished}
                        onChange={(e) => setIsPublished(e.target.checked)}
                        color="success"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                          Publish Project Page
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          If enabled, your showcase will be visible on the explore page and accessible publicly.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>
              </Grid>
            )}
          </Box>

          <Box sx={{ borderTop: `1px solid ${theme.palette.divider}`, p: 4, display: 'flex', justifyContent: 'space-between' }}>
            <Button
              variant="outlined"
              startIcon={<NavigateBeforeIcon />}
              onClick={() => setActiveTab((prev) => Math.max(0, prev - 1))}
              disabled={activeTab === 0}
            >
              Previous Section
            </Button>

            {activeTab < 3 ? (
              <Button
                variant="contained"
                endIcon={<NavigateNextIcon />}
                onClick={() => setActiveTab((prev) => Math.min(3, prev + 1))}
              >
                Next Section
              </Button>
            ) : (
              <Button
                type="submit"
                variant="contained"
                color="success"
                size="large"
                disabled={saving}
                sx={{
                  boxShadow: '0 4px 14px rgba(46, 125, 50, 0.3)',
                  '&:hover': { boxShadow: '0 6px 20px rgba(46, 125, 50, 0.45)' },
                }}
              >
                {saving ? <CircularProgress size={20} color="inherit" /> : isEditMode ? 'Save Project' : 'Create Project'}
              </Button>
            )}
          </Box>
        </form>
      </Card>
    </Box>
  );
}
