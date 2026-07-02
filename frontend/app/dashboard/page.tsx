'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import CardMedia from '@mui/material/CardMedia';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  OpenInNew as OpenInNewIcon,
  QrCode as QrCodeIcon,
  Download as DownloadIcon,
  WorkspacePremium as WorkspacePremiumIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';

interface Project {
  _id: string;
  teamName: string;
  tagline: string;
  achievement: string;
  slug: string;
  projectSlug?: string;
  isPublished: boolean;
  qrCodeUrl: string;
  teamPhotoUrl?: string;
  screenshotUrls?: string[];
}

export default function DashboardPage() {
  const { user, loading: authLoading, updateTeamSlug } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [qrCodeData, setQrCodeData] = useState<{ name: string; url: string } | null>(null);

  // Claim Team Name dialog state
  const [claimDialogOpen, setClaimDialogOpen] = useState(false);
  const [teamSlugInput, setTeamSlugInput] = useState('');
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [availabilityMsg, setAvailabilityMsg] = useState('');
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  // Trigger claim team name dialog if user is authenticated but doesn't have a teamSlug
  useEffect(() => {
    if (user && !user.teamSlug && !authLoading) {
      setClaimDialogOpen(true);
    }
  }, [user, authLoading]);

  const checkAvailability = async (slug: string) => {
    if (!slug) {
      setAvailabilityMsg('');
      setIsAvailable(null);
      return;
    }
    const cleanSlug = slug.trim().toLowerCase();
    const slugRegex = /^[a-zA-Z0-9_-]+$/;
    if (!slugRegex.test(cleanSlug)) {
      setAvailabilityMsg('Only alphanumeric characters, hyphens (-) and underscores (_) allowed');
      setIsAvailable(false);
      return;
    }
    try {
      const res = await apiFetch(`/api/auth/check-team/${cleanSlug}`);
      const data = await res.json();
      if (data.success && data.available) {
        setAvailabilityMsg('Handle is available!');
        setIsAvailable(true);
      } else {
        setAvailabilityMsg(data.message || 'Handle is already taken');
        setIsAvailable(false);
      }
    } catch (err) {
      setAvailabilityMsg('Failed to check availability');
      setIsAvailable(false);
    }
  };

  const handleClaimSubmit = async () => {
    if (!teamSlugInput || !isAvailable) return;
    setClaimLoading(true);
    setClaimError('');
    try {
      const res = await apiFetch('/api/auth/claim-team', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamSlug: teamSlugInput }),
      });
      const data = await res.json();
      if (data.success) {
        updateTeamSlug(data.teamSlug);
        setClaimDialogOpen(false);
      } else {
        setClaimError(data.message || 'Failed to claim team name');
      }
    } catch (err: any) {
      setClaimError(err.message || 'An error occurred while claiming team name');
    } finally {
      setClaimLoading(false);
    }
  };

  // Protection redirect
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const fetchMyProjects = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/projects/my-projects');
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error('Failed to fetch user projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProjects();
  }, [user]);

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await apiFetch(`/api/projects/${deleteId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setProjects((prev) => prev.filter((p) => p._id !== deleteId));
      }
    } catch (err) {
      console.error('Failed to delete project:', err);
    } finally {
      setDeleteId(null);
    }
  };

  const handleQrClick = (teamName: string, relativeUrl: string) => {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    // Append full URL for downloading/rendering if stored relative
    const qrUrl = relativeUrl.startsWith('http') ? relativeUrl : `${backendUrl}${relativeUrl}`;
    setQrCodeData({ name: teamName, url: qrUrl });
    setQrDialogOpen(true);
  };

  const handleDownloadQr = () => {
    if (!qrCodeData) return;
    const link = document.createElement('a');
    link.href = qrCodeData.url;
    link.download = `${qrCodeData.name.toLowerCase().replace(/\s+/g, '-')}-qr.png`;
    // Must set target and crossOrigin for safety if downloading external assets
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getAchievementColor = (badge: string) => {
    switch (badge) {
      case 'Winner': return '#F59E0B';
      case 'Runner-up': return '#14B8A6';
      case 'Finalist': return '#3B82F6';
      case 'Top 10': return '#8B5CF6';
      default: return '#6B7280';
    }
  };

  if (authLoading || (!user && authLoading)) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (!user) return null;

  return (
    <>
      <Navbar />
      <Container maxWidth="xl" sx={{ py: 6 }}>
        {/* Header and CTA */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 6 }}>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 900, mb: 1 }}>
              Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage, publish, and share your hackathon project showcase pages.
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {(!user.plan || user.plan === 'free') && (
              <Typography variant="body2" sx={{ fontWeight: 600, color: projects.length >= 4 ? 'error.main' : 'text.secondary' }}>
                {projects.length} / 4 projects used
              </Typography>
            )}
            
            {(!user.plan || user.plan === 'free') && projects.length >= 4 ? (
              <Link href="/pricing" style={{ textDecoration: 'none' }}>
                <Button variant="contained" color="secondary" size="large">
                  Upgrade to add more projects
                </Button>
              </Link>
            ) : (
              <Link href="/dashboard/new" style={{ textDecoration: 'none' }}>
                <Button variant="contained" size="large" startIcon={<AddIcon />}>
                  Create Project
                </Button>
              </Link>
            )}
          </Box>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress color="primary" size={50} />
          </Box>
        ) : projects.length === 0 ? (
          <Card
            sx={{
              p: 6,
              textAlign: 'center',
              border: `2px dashed ${theme.palette.divider}`,
              background: 'transparent',
              boxShadow: 'none',
              borderRadius: 5,
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
              No projects created yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4, maxWidth: 400, mx: 'auto' }}>
              Showcase your team wins. Create your first page to get a shareable showcase link and QR code.
            </Typography>
            <Link href="/dashboard/new" style={{ textDecoration: 'none' }}>
              <Button variant="contained" startIcon={<AddIcon />}>
                Create Your First Project
              </Button>
            </Link>
          </Card>
        ) : (
          <Grid container spacing={4}>
            {projects.map((proj, index) => {
              const isLocked = (!user.plan || user.plan === 'free') && index >= 4;
              return (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={proj._id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 4,
                    boxShadow: isDark ? '0 12px 40px rgba(0,0,0,0.4)' : '0 12px 30px rgba(0,0,0,0.08)',
                    border: 'none',
                    minHeight: 320,
                  }}
                >
                  {/* Cover image background */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundImage: `url(${proj.teamPhotoUrl || (proj.screenshotUrls && proj.screenshotUrls.length > 0 ? proj.screenshotUrls[0] : 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80')})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      zIndex: 0,
                      transition: 'transform 0.4s ease',
                      '&:hover': {
                        transform: 'scale(1.05)',
                      }
                    }}
                  />
                  {/* Dark/light gradient overlay for readability */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: isDark
                        ? 'linear-gradient(to bottom, rgba(15, 23, 42, 0.3) 0%, rgba(15, 23, 42, 0.7) 50%, rgba(15, 23, 42, 0.95) 100%)'
                        : 'linear-gradient(to bottom, rgba(243, 244, 246, 0.2) 0%, rgba(243, 244, 246, 0.55) 50%, rgba(243, 244, 246, 0.98) 100%)',
                      zIndex: 1,
                    }}
                  />

                  {/* Card Content Overlay */}
                  <CardContent
                    sx={{
                      position: 'relative',
                      zIndex: 2,
                      flexGrow: 1,
                      p: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2.5,
                      color: isDark ? '#ffffff' : '#0f172a',
                    }}
                  >
                    {isLocked && (
                      <Box sx={{ position: 'absolute', top: '45%', left: 0, right: 0, textAlign: 'center', zIndex: 10 }}>
                        <Chip label="Read-only (Plan Limit)" color="error" variant="filled" sx={{ fontWeight: 900, backdropFilter: 'blur(4px)' }} />
                      </Box>
                    )}
                    {/* Top Row: Status Chips */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Chip
                        label={proj.isPublished ? 'Published' : 'Draft'}
                        color={proj.isPublished ? 'success' : 'default'}
                        variant="filled"
                        size="small"
                        sx={{ fontWeight: 700, borderRadius: 2 }}
                      />
                      <Chip
                        icon={<WorkspacePremiumIcon sx={{ color: '#fff !important', fontSize: '16px' }} />}
                        label={proj.achievement}
                        size="small"
                        sx={{
                          backgroundColor: getAchievementColor(proj.achievement),
                          color: '#ffffff',
                          fontWeight: 700,
                          borderRadius: 2,
                          fontSize: '11px',
                        }}
                      />
                    </Box>

                    {/* Team Name and Tagline */}
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 900, mb: 1, color: isDark ? '#ffffff' : '#0f172a', textShadow: isDark ? '0 2px 4px rgba(0,0,0,0.3)' : 'none' }}>
                        {proj.teamName}
                      </Typography>
                      <Typography variant="body2" sx={{ minHeight: '40px', fontWeight: 600, color: isDark ? 'rgba(255, 255, 255, 0.9)' : '#000000', textShadow: isDark ? '0 1px 2px rgba(0,0,0,0.2)' : 'none' }}>
                        {proj.tagline}
                      </Typography>
                    </Box>

                    {/* Quick Link displays */}
                    {proj.isPublished ? (
                      <Box
                        sx={{
                          py: 0.8,
                          px: 1.5,
                          borderRadius: 2.5,
                          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.08)',
                          border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(16, 185, 129, 0.18)',
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: '13px',
                          color: isDark ? '#A7F3D0' : '#065f46',
                        }}
                      >
                        Public Link:{' '}
                        <Link
                          href={`/${user?.teamSlug || 'team'}/${proj.projectSlug || proj.slug}`}
                          target="_blank"
                          style={{
                            fontWeight: 700,
                            color: isDark ? '#ffffff' : '#047857',
                            textDecoration: 'underline',
                            marginLeft: '4px',
                          }}
                        >
                          /{user?.teamSlug || 'team'}/{proj.projectSlug || proj.slug}
                        </Link>
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          py: 0.8,
                          px: 1.5,
                          borderRadius: 2.5,
                          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.03)',
                          border: isDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(0, 0, 0, 0.06)',
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: '13px',
                          color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#475569',
                        }}
                      >
                        Currently private. Publish to share.
                      </Box>
                    )}
                  </CardContent>

                  {/* Actions footer */}
                  <CardActions
                    sx={{
                      position: 'relative',
                      zIndex: 2,
                      p: 2,
                      justifyContent: 'space-between',
                      background: isDark ? 'rgba(15, 23, 42, 0.55)' : 'rgba(243, 244, 246, 0.8)',
                      borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.08)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <Box>
                      <IconButton
                        onClick={() => handleQrClick(proj.teamName, proj.qrCodeUrl)}
                        title="View QR Code"
                        sx={{ color: isDark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(15, 23, 42, 0.7)', '&:hover': { color: isDark ? '#ffffff' : '#0f172a', backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)' } }}
                      >
                        <QrCodeIcon />
                      </IconButton>
                      {proj.isPublished && (
                        <Link href={`/${user?.teamSlug || 'team'}/${proj.projectSlug || proj.slug}`} target="_blank">
                          <IconButton
                            title="View Public Page"
                            sx={{ color: isDark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(15, 23, 42, 0.7)', '&:hover': { color: isDark ? '#ffffff' : '#0f172a', backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)' } }}
                          >
                            <OpenInNewIcon />
                          </IconButton>
                        </Link>
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Link href={`/dashboard/edit/${proj._id}`} style={{ textDecoration: 'none', pointerEvents: isLocked ? 'none' : 'auto' }}>
                        <Button
                          variant="outlined"
                          startIcon={<EditIcon />}
                          size="small"
                          disabled={isLocked}
                          sx={{
                            color: isDark ? '#ffffff' : '#0f172a',
                            borderColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(15, 23, 42, 0.25)',
                            fontWeight: 700,
                            borderRadius: 2,
                            '&:hover': {
                              borderColor: isDark ? '#ffffff' : '#0f172a',
                              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                            },
                          }}
                        >
                          {isLocked ? 'Locked' : 'Edit'}
                        </Button>
                      </Link>
                      <IconButton
                        onClick={() => handleDeleteClick(proj._id)}
                        title="Delete Project"
                        sx={{ color: isDark ? '#f87171' : '#dc2626', '&:hover': { color: isDark ? '#ef4444' : '#b91c1c', backgroundColor: isDark ? 'rgba(239, 68, 68, 0.08)' : 'rgba(220, 38, 38, 0.04)' } }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            )})}
          </Grid>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)}>
          <DialogTitle sx={{ fontWeight: 800 }}>Confirm Deletion</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              Are you sure you want to delete this project? This action is permanent and cannot be undone. All team showcase settings and image links will be deleted.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setDeleteId(null)} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleConfirmDelete} variant="contained" color="error">
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* QR Code Dialog */}
        <Dialog open={qrDialogOpen} onClose={() => setQrDialogOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 800, textAlign: 'center' }}>
            {qrCodeData?.name} QR Code
          </DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 3 }}>
            {qrCodeData?.url && (
              <Box
                sx={{
                  p: 2,
                  background: '#FFFFFF',
                  borderRadius: 4,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrCodeData.url}
                  alt={`${qrCodeData.name} QR Code`}
                  style={{ width: '220px', height: '220px' }}
                />
              </Box>
            )}
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', px: 2 }}>
              This QR code points directly to your project&apos;s public showcase page. Download it to insert into your pitch deck or resume PDF.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
            <Button onClick={() => setQrDialogOpen(false)} variant="outlined">
              Close
            </Button>
            <Button onClick={handleDownloadQr} variant="contained" startIcon={<DownloadIcon />}>
              Download PNG
            </Button>
          </DialogActions>
        </Dialog>

        {/* Claim Team Handle Dialog (Forced for new users without a team slug) */}
        <Dialog 
          open={claimDialogOpen} 
          onClose={(event, reason) => {
            // Prevent close via backdrop click or escape key
            if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
              return;
            }
            setClaimDialogOpen(false);
          }}
          maxWidth="xs" 
          fullWidth
          slotProps={{
            paper: {
              sx: {
                bgcolor: '#F3F4F6',
                color: '#111827',
              }
            }
          }}
        >
          <DialogTitle sx={{ fontWeight: 900, textAlign: 'center', pt: 4, color: '#111827' }}>
            Claim Your Unique Team Name
          </DialogTitle>
          <DialogContent sx={{ py: 2 }}>
            <Typography variant="body2" sx={{ mb: 3, textAlign: 'center', color: '#4B5563' }}>
              Define your custom shareable URL. You can change this later from your Profile Settings.
              <br />
              <strong>Format:</strong> Only alphanumeric characters, hyphens (-) and underscores (_) are allowed (e.g. <code>my-awesome-team</code>).
            </Typography>
            
            {claimError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {claimError}
              </Alert>
            )}

            <TextField
              autoFocus
              fullWidth
              label="Team Name / Handle"
              variant="outlined"
              placeholder="e.g. codex-builders"
              value={teamSlugInput}
              onChange={(e) => {
                const val = e.target.value.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9_-]/g, '');
                setTeamSlugInput(val);
                checkAvailability(val);
              }}
              slotProps={{
                htmlInput: {
                  maxLength: 30,
                  style: { color: '#111827' }
                },
                inputLabel: {
                  style: { color: '#4B5563' }
                }
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: '#D1D5DB',
                  },
                  '&:hover fieldset': {
                    borderColor: '#9CA3AF',
                  },
                }
              }}
              helperText={
                availabilityMsg ? (
                  <Typography 
                    variant="caption" 
                    color={isAvailable ? 'success.main' : 'error.main'}
                    sx={{ fontWeight: 600 }}
                  >
                    {availabilityMsg}
                  </Typography>
                ) : (
                  <Typography variant="caption" sx={{ color: '#6B7280' }}>
                    Choose a unique brand handle for your public pages.
                  </Typography>
                )
              }
              error={isAvailable === false}
            />

            {teamSlugInput && (
              <Box sx={{ mt: 2, p: 1.5, bgcolor: '#E5E7EB', borderRadius: 2, border: '1px solid', borderColor: '#D1D5DB' }}>
                <Typography variant="caption" sx={{ color: '#4B5563' }}>
                  Your project links will look like:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', mt: 0.5 }}>
                  http://localhost:3000/{teamSlugInput || '{team_name}'}/[project_name]
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 4, pt: 1, justifyContent: 'center' }}>
            <Button
              onClick={handleClaimSubmit}
              variant="contained"
              size="large"
              disabled={!isAvailable || claimLoading}
              sx={{ minWidth: 150 }}
            >
              {claimLoading ? <CircularProgress size={24} /> : 'Claim Handle'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}
