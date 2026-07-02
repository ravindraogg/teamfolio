'use client';

// Requires: npm install framer-motion

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { useTheme } from '@mui/material/styles';
import { motion, AnimatePresence, animate } from 'framer-motion';
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  WorkspacePremium as WorkspacePremiumIcon,
  GitHub as GitHubIcon,
  LinkedIn as LinkedInIcon,
  Language as LanguageIcon,
  Group as GroupIcon,
  Code as CodeIcon,
  Launch as LaunchIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import Navbar from '../../components/Navbar';
import { apiFetch } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import StackIcon from 'tech-stack-icons';
import { getIconName, SUPPORTED_ICONS } from './[projectSlug]/ProjectShowcaseClient';

interface Member {
  name: string;
  role: string;
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  avatarUrl?: string;
}

interface Project {
  _id: string;
  projectName: string;
  teamName: string;
  tagline: string;
  teamPhotoUrl: string;
  hackathonName: string;
  achievement: string;
  projectSlug: string;
  slug: string;
  techStack: string[];
  members: Member[];
  problemStatement: string;
}

interface TeamData {
  name: string;
  avatarUrl?: string;
  teamSlug: string;
}

const MotionCard = motion(Card);

/** Counts up from 0 to value once, on mount / whenever value changes. */
function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [value]);

  return <>{display}</>;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '12%' : '-12%',
    opacity: 0,
    scale: 1.03,
  }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (direction: number) => ({
    x: direction > 0 ? '-12%' : '12%',
    opacity: 0,
    scale: 1.03,
  }),
};

export default function TeamProjectsPage() {
  const { user } = useAuth();
  const theme = useTheme();
  const router = useRouter();
  const params = useParams();
  const teamSlug = (params?.teamSlug as string) || '';

  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState<TeamData | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const dragStartX = useRef(0);

  const isDark = theme.palette.mode === 'dark';
  const isOwner = !!(user && user.teamSlug && user.teamSlug.toLowerCase() === teamSlug.toLowerCase());

  useEffect(() => {
    if (!teamSlug) return;

    const fetchTeamProjects = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/api/projects/team/${teamSlug}`);
        const data = await res.json();
        if (data.success) {
          setTeam(data.team);
          setProjects(data.projects);
        } else {
          setTeam(null);
          setProjects([]);
        }
      } catch (err) {
        console.error('Error fetching team projects:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTeamProjects();
  }, [teamSlug]);

  // Filter projects with valid team photos for slider
  const sliderProjects = projects.filter((p) => p.teamPhotoUrl);

  // Auto-play slider
  useEffect(() => {
    if (sliderProjects.length <= 1) return;
    const interval = setInterval(() => {
      setDirection(1);
      setActiveSlide((prev) => (prev + 1) % sliderProjects.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [sliderProjects.length]);

  const handlePrevSlide = () => {
    setDirection(-1);
    setActiveSlide((prev) => (prev === 0 ? sliderProjects.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setDirection(1);
    setActiveSlide((prev) => (prev + 1) % sliderProjects.length);
  };

  const handleDragEnd = (
    _e: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { x: number } }
  ) => {
    const delta = info.offset.x;
    if (delta < -80) handleNextSlide();
    else if (delta > 80) handlePrevSlide();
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

  if (loading) {
    return (
      <>
        <Navbar />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <CircularProgress size={60} color="primary" />
        </Box>
      </>
    );
  }

  if (!team) {
    return (
      <>
        <Navbar />
        <Container maxWidth="sm" sx={{ py: 15, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontWeight: 900, mb: 2 }}>
            Team Not Found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            The team profile you are trying to view does not exist.
          </Typography>
          <Button variant="contained" onClick={() => router.push('/explore')}>
            Explore Projects
          </Button>
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <Box
        sx={{
          minHeight: '100vh',
          background: isDark
            ? 'radial-gradient(circle at top right, rgba(99, 102, 241, 0.1), transparent 40%), radial-gradient(circle at bottom left, rgba(168, 85, 247, 0.05), transparent 40%)'
            : 'radial-gradient(circle at top right, rgba(99, 102, 241, 0.05), transparent 40%)',
          py: 6,
        }}
      >
        <Container maxWidth="lg">
          {/* Back to Explore button */}
          <Box sx={{ mb: 4 }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => router.push('/explore')}
              sx={{
                color: 'text.secondary',
                '&:hover': { color: 'primary.main', backgroundColor: 'transparent' },
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Back to Explore
            </Button>
          </Box>

          {/* Team Profile Header Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card
              sx={{
                p: 4,
                mb: 6,
                background: isDark ? 'rgba(17, 24, 39, 0.6)' : 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 4,
                textAlign: 'center',
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', height: 160, width: '100%' }}>
                  {/* Surrounding team member avatars */}
                  {Array.from(new Map(projects.flatMap(p => p.members || []).map(m => [m.name, m])).values())
                    .filter(m => m.name !== team.name)
                    .map((m, i) => {
                    const positions = [
                      { x: -100, y: -20 },
                      { x: 100, y: 15 },
                      { x: -160, y: 30 },
                      { x: 160, y: -30 },
                      { x: -75, y: 55 },
                      { x: 75, y: -50 },
                      { x: -130, y: -50 },
                      { x: 130, y: 50 },
                    ];
                    const pos = positions[i % positions.length];
                    return (
                      <motion.div
                        key={m.name}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
                        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 + (i * 0.1) }}
                        style={{ position: 'absolute', zIndex: 5 }}
                      >
                        <Avatar
                          src={m.avatarUrl}
                          alt={m.name}
                          sx={{
                            width: 52,
                            height: 52,
                            border: `3px solid ${isDark ? '#1F2937' : '#FFFFFF'}`,
                            boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.4)' : '0 4px 12px rgba(0,0,0,0.1)',
                            bgcolor: theme.palette.secondary.main,
                          }}
                        >
                          {m.name.charAt(0).toUpperCase()}
                        </Avatar>
                      </motion.div>
                    );
                  })}

                  {/* Main Team Avatar in the center */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
                    style={{ zIndex: 10, position: 'relative' }}
                  >
                    <Box
                      onClick={() => {
                        if (isOwner) {
                          router.push('/profile');
                        }
                      }}
                      sx={{
                        position: 'relative',
                        cursor: isOwner ? 'pointer' : 'default',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        '&:hover .avatar-edit-overlay': {
                          opacity: 1,
                        },
                      }}
                    >
                      <Avatar
                        src={team.avatarUrl || ''}
                        alt={team.name}
                        sx={{
                          width: 110,
                          height: 110,
                          fontSize: '2.5rem',
                          fontWeight: 900,
                          bgcolor: theme.palette.primary.main,
                          border: `4px solid ${theme.palette.primary.main}`,
                          boxShadow: '0px 10px 30px rgba(99, 102, 241, 0.35)',
                        }}
                      >
                        {team.name.charAt(0).toUpperCase()}
                      </Avatar>
                      {isOwner && (
                        <Box
                          className="avatar-edit-overlay"
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            backgroundColor: 'rgba(0, 0, 0, 0.5)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: 0,
                            transition: 'opacity 0.2s ease',
                            color: '#ffffff',
                          }}
                        >
                          <EditIcon fontSize="medium" />
                        </Box>
                      )}
                    </Box>
                  </motion.div>
                </Box>

                <Box>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 900,
                      letterSpacing: '-0.02em',
                      mb: 1,
                      background: 'linear-gradient(135deg, #6366F1 0%, #A855F7 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    {team.name}
                  </Typography>
                  <Typography variant="subtitle1" color="text.secondary" sx={{ fontWeight: 500 }}>
                    @{team.teamSlug}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 3, mt: 1 }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>
                      <AnimatedCounter value={projects.length} />
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                      Showcases
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      width: '1px',
                      backgroundColor: theme.palette.divider,
                      alignSelf: 'stretch',
                    }}
                  />
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>
                      <AnimatedCounter
                        value={Array.from(new Set(projects.flatMap((p) => p.members?.map((m) => m.name) || []))).length}
                      />
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>
                      Team Members
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Card>
          </motion.div>

          {/* Sliding Cover Photos Showcase (Carousel) */}
          {sliderProjects.length > 0 && (
            <Box sx={{ mb: 8 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 3 }}>
                Team Memories &amp; Cover Photos
              </Typography>

              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: { xs: 260, sm: 420 },
                  borderRadius: 4,
                  overflow: 'hidden',
                  boxShadow: '0px 20px 40px rgba(0,0,0,0.15)',
                  border: `1px solid ${theme.palette.divider}`,
                }}
              >
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                  <motion.div
                    key={activeSlide}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: 'spring', stiffness: 300, damping: 32 },
                      opacity: { duration: 0.35 },
                    }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.15}
                    onDragStart={(_e, info) => {
                      dragStartX.current = info.point.x;
                    }}
                    onDragEnd={handleDragEnd}
                    style={{ position: 'absolute', inset: 0, cursor: 'grab' }}
                  >
                    {/* Active Slide Background */}
                    <CardMedia
                      component="img"
                      image={sliderProjects[activeSlide].teamPhotoUrl}
                      alt={sliderProjects[activeSlide].projectName}
                      draggable={false}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        pointerEvents: 'none',
                        userSelect: 'none',
                      }}
                    />

                    {/* Glassmorphic Gradient Overlay */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.85) 100%)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                        p: { xs: 3, md: 5 },
                      }}
                    >
                      <Box sx={{ maxWidth: { xs: '100%', md: '75%' } }}>
                        <Chip
                          icon={<WorkspacePremiumIcon sx={{ color: '#fff !important', fontSize: 14 }} />}
                          label={sliderProjects[activeSlide].achievement}
                          size="small"
                          sx={{
                            backgroundColor: getAchievementColor(sliderProjects[activeSlide].achievement),
                            color: '#fff',
                            fontWeight: 700,
                            mb: 1.5,
                          }}
                        />
                        <Typography variant="h4" sx={{ color: '#fff', fontWeight: 900, mb: 1, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                          {sliderProjects[activeSlide].projectName}
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.85)', mb: 2, textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                          {sliderProjects[activeSlide].tagline}
                        </Typography>
                        <Link
                          href={`/${team.teamSlug}/${sliderProjects[activeSlide].projectSlug}`}
                          style={{ textDecoration: 'none' }}
                        >
                          <Button
                            variant="contained"
                            size="medium"
                            endIcon={<LaunchIcon />}
                            sx={{
                              borderRadius: 2,
                              fontWeight: 700,
                              backgroundColor: '#fff',
                              color: '#000',
                              '&:hover': { backgroundColor: 'rgba(255,255,255,0.9)' },
                            }}
                          >
                            View Project Showcase
                          </Button>
                        </Link>
                      </Box>
                    </Box>
                  </motion.div>
                </AnimatePresence>

                {/* Slider Controls */}
                {sliderProjects.length > 1 && (
                  <>
                    <IconButton
                      onClick={handlePrevSlide}
                      sx={{
                        position: 'absolute',
                        left: 16,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#fff',
                        backgroundColor: 'rgba(0,0,0,0.3)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 2,
                        '&:hover': { backgroundColor: 'rgba(0,0,0,0.6)' },
                      }}
                    >
                      <ArrowBackIcon />
                    </IconButton>
                    <IconButton
                      onClick={handleNextSlide}
                      sx={{
                        position: 'absolute',
                        right: 16,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#fff',
                        backgroundColor: 'rgba(0,0,0,0.3)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 2,
                        '&:hover': { backgroundColor: 'rgba(0,0,0,0.6)' },
                      }}
                    >
                      <ArrowForwardIcon />
                    </IconButton>

                    {/* Pagination indicators */}
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 16,
                        right: 16,
                        display: 'flex',
                        gap: 1,
                        zIndex: 2,
                      }}
                    >
                      {sliderProjects.map((_, i) => (
                        <Box
                          key={i}
                          onClick={() => {
                            setDirection(i > activeSlide ? 1 : -1);
                            setActiveSlide(i);
                          }}
                          sx={{
                            width: i === activeSlide ? 22 : 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: i === activeSlide ? '#fff' : 'rgba(255,255,255,0.4)',
                            cursor: 'pointer',
                            transition: 'all 0.3s',
                          }}
                        />
                      ))}
                    </Box>
                  </>
                )}
              </Box>
            </Box>
          )}

          {/* Projects & Team Members Section */}
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 4 }}>
            Project Showcases &amp; Team Contributions
          </Typography>

          {projects.length === 0 ? (
            <Card sx={{ p: 5, textAlign: 'center', border: `1px solid ${theme.palette.divider}` }}>
              <Typography variant="h6" color="text.secondary">
                No public projects published yet.
              </Typography>
            </Card>
          ) : (
            <Grid container spacing={4}>
              {projects.map((proj, index) => (
                <Grid size={{ xs: 12 }} key={proj._id}>
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.5, delay: Math.min(index, 4) * 0.08 }}
                    style={{ height: '100%' }}
                  >
                    <MotionCard
                      whileHover={{ y: -6, boxShadow: '0px 20px 40px rgba(0,0,0,0.25)' }}
                      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        background: isDark ? 'rgba(17, 24, 39, 0.4)' : 'rgba(255, 255, 255, 0.5)',
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${theme.palette.divider}`,
                        borderRadius: 4,
                        overflow: 'hidden',
                        height: '100%',
                      }}
                    >
                      {/* Project Top: Thumbnail cover */}
                      <Box
                        sx={{
                          width: { xs: '100%', md: '40%' },
                          flexShrink: 0,
                          position: 'relative',
                          overflow: 'hidden',
                          '&:hover .thumb-img': { transform: 'scale(1.05)' },
                        }}
                      >
                        <CardMedia
                          component="img"
                          className="thumb-img"
                          image={
                            proj.teamPhotoUrl ||
                            'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=600&q=80'
                          }
                          alt={proj.projectName}
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                            transition: 'transform 0.6s ease',
                          }}
                        />
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 12,
                            left: 12,
                          }}
                        >
                          <Chip
                            icon={<WorkspacePremiumIcon sx={{ color: '#fff !important', fontSize: 13 }} />}
                            label={proj.achievement}
                            size="small"
                            sx={{
                              backgroundColor: getAchievementColor(proj.achievement),
                              color: '#fff',
                              fontWeight: 700,
                            }}
                          />
                        </Box>
                      </Box>

                      {/* Project Right Side: Details & Contributed Members Card */}
                      <CardContent sx={{ flex: 1, p: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                            {proj.hackathonName}
                          </Typography>
                          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1, mt: 0.5, color: 'text.primary' }}>
                            {proj.projectName}
                          </Typography>
                          <Typography variant="body1" color="text.secondary">
                            {proj.tagline}
                          </Typography>
                        </Box>

                        {/* Tech Stack used */}
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CodeIcon fontSize="small" color="action" /> Technologies Used
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {proj.techStack.map((tech, techIdx) => {
                              const iconName = getIconName(tech);
                              const hasIcon = SUPPORTED_ICONS.has(iconName);
                              return (
                                <motion.div
                                  key={tech}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  whileInView={{ opacity: 1, scale: 1 }}
                                  viewport={{ once: true }}
                                  transition={{ duration: 0.25, delay: techIdx * 0.03 }}
                                  style={{ display: 'inline-flex' }}
                                >
                                  <Chip
                                    label={tech}
                                    size="small"
                                    avatar={
                                      hasIcon ? (
                                        <Box sx={{ width: 14, height: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                          <StackIcon name={iconName} />
                                        </Box>
                                      ) : undefined
                                    }
                                    sx={{
                                      fontWeight: 600,
                                      fontSize: '11px',
                                      borderRadius: 2,
                                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                                      border: `1px solid ${theme.palette.divider}`,
                                      ...(hasIcon ? { pl: 0.5 } : {}),
                                    }}
                                  />
                                </motion.div>
                              );
                            })}
                          </Box>
                        </Box>

                        {/* A separate all team members card listed inside each project */}
                        <Card
                          sx={{
                            p: 2.5,
                            backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
                            border: `1px dashed ${theme.palette.divider}`,
                            borderRadius: 3,
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 800,
                              mb: 2,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              color: 'text.secondary',
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}
                          >
                            <GroupIcon fontSize="small" /> Project Contributors ({proj.members?.length || 0})
                          </Typography>

                          {proj.members && proj.members.length > 0 ? (
                            <Grid container spacing={2}>
                              {proj.members.map((member, idx) => (
                                <Grid size={{ xs: 12, sm: 6 }} key={idx}>
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      p: 1.5,
                                      borderRadius: 2,
                                      border: `1px solid ${theme.palette.divider}`,
                                      backgroundColor: isDark ? 'rgba(17, 24, 39, 0.4)' : '#fff',
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                      <Avatar
                                        src={member.avatarUrl || ''}
                                        alt={member.name}
                                        sx={{ width: 36, height: 36, border: `1px solid ${theme.palette.primary.main}` }}
                                      >
                                        {member.name.charAt(0)}
                                      </Avatar>
                                      <Box>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                                          {member.name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                          {member.role}
                                        </Typography>
                                      </Box>
                                    </Box>

                                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                                      {member.githubUrl && (
                                        <Link href={member.githubUrl} target="_blank">
                                          <IconButton size="small" sx={{ p: 0.5, color: 'inherit' }}>
                                            <GitHubIcon sx={{ fontSize: 16 }} />
                                          </IconButton>
                                        </Link>
                                      )}
                                      {member.linkedinUrl && (
                                        <Link href={member.linkedinUrl} target="_blank">
                                          <IconButton size="small" sx={{ p: 0.5, color: 'primary.main' }}>
                                            <LinkedInIcon sx={{ fontSize: 16 }} />
                                          </IconButton>
                                        </Link>
                                      )}
                                      {member.portfolioUrl && (
                                        <Link href={member.portfolioUrl} target="_blank">
                                          <IconButton size="small" sx={{ p: 0.5, color: 'secondary.main' }}>
                                            <LanguageIcon sx={{ fontSize: 16 }} />
                                          </IconButton>
                                        </Link>
                                      )}
                                    </Box>
                                  </Box>
                                </Grid>
                              ))}
                            </Grid>
                          ) : (
                            <Typography variant="caption" color="text.secondary">
                              No team members registered for this showcase.
                            </Typography>
                          )}
                        </Card>

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                          <Link href={`/${team.teamSlug}/${proj.projectSlug}`} style={{ textDecoration: 'none' }}>
                            <Button variant="contained" endIcon={<LaunchIcon />} sx={{ borderRadius: 2, fontWeight: 700 }}>
                              Open Full Showcase
                            </Button>
                          </Link>
                        </Box>
                      </CardContent>
                    </MotionCard>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>
    </>
  );
}