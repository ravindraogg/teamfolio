'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { useTheme } from '@mui/material/styles';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';

export default function ProfilePage() {
  const { user, loading: authLoading, updateTeamSlug, updateUser } = useAuth();
  const router = useRouter();
  const theme = useTheme();

  const [teamSlugInput, setTeamSlugInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Live availability states
  const [availabilityMsg, setAvailabilityMsg] = useState('');
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  // Protection redirect
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const [initialized, setInitialized] = useState(false);

  // Set initial input states when user loaded
  useEffect(() => {
    if (user && !initialized) {
      setTeamSlugInput(user.teamSlug || '');
      setNameInput(user.name || '');
      setAvatarUrlInput(user.avatarUrl || '');
      setInitialized(true);
    }
  }, [user, initialized]);

  const checkAvailability = async (slug: string) => {
    if (!slug) {
      setAvailabilityMsg('');
      setIsAvailable(null);
      return;
    }
    // If they typed their current team name, it is automatically available
    if (user && slug.toLowerCase() === (user.teamSlug || '').toLowerCase()) {
      setAvailabilityMsg('This is your current team name');
      setIsAvailable(true);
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (teamSlugInput && isAvailable === false) return;

    setSaving(true);
    setSuccessMsg('');
    setInfoMsg('');
    setErrorMsg('');

    try {
      let updatedUser = { ...user };
      let hasUpdates = false;

      // 1. Save Team Slug if modified
      if (teamSlugInput.trim().toLowerCase() !== (user.teamSlug || '').toLowerCase()) {
        const res = await apiFetch('/api/auth/claim-team', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ teamSlug: teamSlugInput }),
        });
        const data = await res.json();
        if (!data.success) {
          throw new Error(data.message || 'Failed to claim team name');
        }
        updateTeamSlug(data.teamSlug);
        updatedUser.teamSlug = data.teamSlug;
        hasUpdates = true;
      }

      // 2. Save Name / Avatar URL if modified
      const nameChanged = nameInput.trim() !== (user.name || '');
      const avatarChanged = avatarUrlInput.trim() !== (user.avatarUrl || '');

      if (nameChanged || avatarChanged) {
        const res = await apiFetch('/api/auth/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameInput.trim(),
            avatarUrl: avatarUrlInput.trim(),
          }),
        });
        const data = await res.json();
        if (!data.success) {
          throw new Error(data.message || 'Failed to update profile details');
        }
        updatedUser = { ...updatedUser, ...data.user };
        hasUpdates = true;
      }

      if (hasUpdates) {
        updateUser(updatedUser);
        setSuccessMsg('Profile settings updated successfully.');
      } else {
        setInfoMsg('No changes detected. Your profile is already up to date.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while saving.');
    } finally {
      setSaving(false);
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
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Box sx={{ mb: 6 }}>
          <Typography variant="h3" sx={{ fontWeight: 900, mb: 1 }}>
            Profile Settings
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your personal credentials and claim your unique team showcase handle.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Sidebar Info Card */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6, gap: 3 }}>
                <Avatar
                  alt={nameInput || user.name}
                  src={avatarUrlInput}
                  sx={{
                    width: 100,
                    height: 100,
                    fontSize: '2rem',
                    border: `4px solid ${theme.palette.primary.main}`,
                    boxShadow: theme.palette.mode === 'dark' ? '0 0 20px rgba(139, 92, 246, 0.4)' : 'none',
                  }}
                >
                  {(nameInput || user.name || '').charAt(0)}
                </Avatar>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>
                    {nameInput || user.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user.email}
                  </Typography>
                </Box>
                {user.teamSlug && (
                  <Box sx={{ px: 2, py: 1, bgcolor: 'rgba(139, 92, 246, 0.1)', borderRadius: 3, border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>
                      @{user.teamSlug}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Settings Form Card */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 4 }}>
                  Account Information
                </Typography>

                {successMsg && (
                  <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                    {successMsg}
                  </Alert>
                )}
                {infoMsg && (
                  <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                    {infoMsg}
                  </Alert>
                )}
                {errorMsg && (
                  <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                    {errorMsg}
                  </Alert>
                )}

                <Box component="form" onSubmit={handleSave} sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                  <TextField
                    fullWidth
                    label="Display Name"
                    variant="outlined"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      setSuccessMsg('');
                      setInfoMsg('');
                      setErrorMsg('');
                    }}
                    required
                  />

                  <TextField
                    fullWidth
                    label="Profile Picture URL"
                    variant="outlined"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={avatarUrlInput}
                    onChange={(e) => {
                      setAvatarUrlInput(e.target.value);
                      setSuccessMsg('');
                      setInfoMsg('');
                      setErrorMsg('');
                    }}
                    helperText="Direct URL link to your profile picture (supports Unsplash, GitHub avatars, etc.)"
                  />

                  <TextField
                    fullWidth
                    label="Email Address"
                    variant="outlined"
                    value={user.email}
                    disabled
                    slotProps={{
                      input: {
                        readOnly: true,
                      }
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Team Handle / Subdomain (Unique)"
                    variant="outlined"
                    placeholder="e.g. hack-masters"
                    value={teamSlugInput}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9_-]/g, '');
                      setTeamSlugInput(val);
                      checkAvailability(val);
                      setSuccessMsg('');
                      setInfoMsg('');
                      setErrorMsg('');
                    }}
                    error={isAvailable === false}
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
                        'Unique brand subdomain used in your project page URLs.'
                      )
                    }
                  />

                  {teamSlugInput && (
                    <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="caption" color="text.secondary">
                        Shareable showcase URL format:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', mt: 0.5 }}>
                        http://localhost:3000/{teamSlugInput || '{team_name}'}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={saving || (teamSlugInput !== '' && isAvailable === false)}
                      sx={{ minWidth: 150 }}
                    >
                      {saving ? <CircularProgress size={24} /> : 'Save Changes'}
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
