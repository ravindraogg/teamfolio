'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Chip from '@mui/material/Chip';
import Pagination from '@mui/material/Pagination';
import CircularProgress from '@mui/material/CircularProgress';
import { Search as SearchIcon, WorkspacePremium as WorkspacePremiumIcon } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import Navbar from '../../components/Navbar';
import { apiFetch } from '../../utils/api';
import { PROJECT_PLACEHOLDER } from '../../utils/fallbackAssets';

interface Project {
  _id: string;
  teamName: string;
  tagline: string;
  teamPhotoUrl: string;
  hackathonName: string;
  achievement: string;
  slug: string;
  projectSlug: string;
  techStack: string[];
  owner?: {
    _id: string;
    name: string;
    avatarUrl?: string;
    teamSlug?: string;
  };
}

const ACHIEVEMENTS = ['Winner', 'Runner-up', 'Finalist', 'Top 10', 'Participant'];
const POPULAR_TAGS = ['Next.js', 'React', 'MongoDB', 'Node.js', 'FastAPI', 'Solidity', 'TensorFlow', 'IoT', 'TailwindCSS', 'Express'];

export default function ExplorePage() {
  const theme = useTheme();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [achievement, setAchievement] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      let queryParams = `?page=${page}&limit=6`;
      if (search) queryParams += `&search=${encodeURIComponent(search)}`;
      if (achievement) queryParams += `&achievement=${encodeURIComponent(achievement)}`;
      if (selectedTags.length > 0) queryParams += `&techStack=${encodeURIComponent(selectedTags.join(','))}`;

      const res = await apiFetch(`/api/projects${queryParams}`);
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  }, [page, search, achievement, selectedTags]);

  // Fetch when filters or page change
  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // Debounced search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setPage(1); // Reset page on new search
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handleTagToggle = (tag: string) => {
    setPage(1);
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const getAchievementColor = (badge: string) => {
    switch (badge) {
      case 'Winner':
        return '#F59E0B'; // Gold
      case 'Runner-up':
        return '#14B8A6'; // Teal
      case 'Finalist':
        return '#3B82F6'; // Blue
      case 'Top 10':
        return '#8B5CF6'; // Purple
      default:
        return '#6B7280'; // Gray
    }
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ py: 6 }}>
        {/* Header Hero */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              letterSpacing: '-0.03em',
              mb: 2,
              background: 'linear-gradient(135deg, #FFF 30%, #9CA3AF 100%)',
              WebkitBackgroundClip: theme.palette.mode === 'dark' ? 'text' : 'none',
              WebkitTextFillColor: theme.palette.mode === 'dark' ? 'transparent' : 'inherit',
            }}
          >
            Discover Incredible Projects
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 400, maxWidth: 600, mx: 'auto' }}>
            Browse hackathon submissions engineered for real-world impact. Built by creators, ready for showcase.
          </Typography>
        </Box>

        {/* Filter Section Card */}
        <Card
          sx={{
            p: 3,
            mb: 6,
            background: theme.palette.mode === 'dark' ? 'rgba(42, 42, 41, 0.45)' : 'rgba(255, 255, 255, 0.5)',
            boxShadow: 'none',
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Grid container spacing={3} sx={{ alignItems: 'center' }}>
            {/* Search Input */}
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                placeholder="Search team name, project name, or hackathon..."
                fullWidth
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 3 },
                  },
                }}
              />
            </Grid>

            {/* Achievement Filter */}
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="achievement-label">Achievement</InputLabel>
                <Select
                  labelId="achievement-label"
                  label="Achievement"
                  value={achievement}
                  onChange={(e) => {
                    setPage(1);
                    setAchievement(e.target.value);
                  }}
                  sx={{ borderRadius: 3 }}
                >
                  <MenuItem value="">All Achievements</MenuItem>
                  {ACHIEVEMENTS.map((ach) => (
                    <MenuItem key={ach} value={ach}>
                      {ach}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Tech Stack Chips Filter */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: theme.palette.text.secondary }}>
                Filter by Tech Stack:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {POPULAR_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <Chip
                      key={tag}
                      label={tag}
                      onClick={() => handleTagToggle(tag)}
                      color={isSelected ? 'primary' : 'default'}
                      variant={isSelected ? 'filled' : 'outlined'}
                      clickable
                      sx={{
                        borderRadius: 2,
                        fontWeight: 600,
                        '&:hover': {
                          transform: 'scale(1.03)',
                        },
                        transition: 'transform 0.2s',
                      }}
                    />
                  );
                })}
              </Box>
            </Grid>
          </Grid>
        </Card>

        {/* Project Results Grid */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress color="primary" size={60} />
          </Box>
        ) : projects.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 10 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
              No projects found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search queries or selecting different technology tags.
            </Typography>
          </Box>
        ) : (
          <>
            <Grid container spacing={4}>
              {projects.map((proj) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={proj._id}>
                  <Link href={`/${proj.owner?.teamSlug || 'team'}/${proj.projectSlug || proj.slug}`} style={{ textDecoration: 'none' }}>
                    <Card
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        cursor: 'pointer',
                      }}
                    >
                      {/* Project Image */}
                      <CardMedia
                        component="img"
                        height="200"
                        image={
                          proj.teamPhotoUrl ||
                          PROJECT_PLACEHOLDER
                        }
                        alt={proj.teamName}
                        sx={{
                          borderBottom: `1px solid ${theme.palette.divider}`,
                          filter: 'brightness(0.9)',
                        }}
                      />
                      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 3, gap: 2 }}>
                        {/* Top Line: Hackathon & Achievement */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" sx={{ fontWeight: 600, color: theme.palette.text.secondary }} noWrap>
                            {proj.hackathonName}
                          </Typography>
                          <Chip
                            icon={<WorkspacePremiumIcon sx={{ color: '#fff !important', fontSize: '16px' }} />}
                            label={proj.achievement}
                            size="small"
                            sx={{
                              backgroundColor: getAchievementColor(proj.achievement),
                              color: '#ffffff',
                              fontWeight: 700,
                              borderRadius: 1.5,
                              fontSize: '11px',
                            }}
                          />
                        </Box>

                        {/* Title and Tagline */}
                        <Box>
                          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, color: theme.palette.text.primary }}>
                            {proj.teamName}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              minHeight: '40px',
                            }}
                          >
                            {proj.tagline}
                          </Typography>
                        </Box>

                        {/* Tech Stack Chips */}
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 'auto' }}>
                          {proj.techStack.slice(0, 4).map((tech) => (
                            <Chip
                              key={tech}
                              label={tech}
                              size="small"
                              sx={{
                                fontSize: '10px',
                                fontWeight: 600,
                                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                border: `1px solid ${theme.palette.divider}`,
                              }}
                            />
                          ))}
                          {proj.techStack.length > 4 && (
                            <Chip
                              label={`+${proj.techStack.length - 4}`}
                              size="small"
                              sx={{ fontSize: '10px', fontWeight: 600 }}
                            />
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Link>
                </Grid>
              ))}
            </Grid>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(e, value) => {
                    setPage(value);
                    window.scrollTo({ top: 300, behavior: 'smooth' });
                  }}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </>
        )}
      </Container>
    </>
  );
}
