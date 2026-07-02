'use client';

import React, { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';
import { apiFetch, setAccessToken } from '../../utils/api';

function CallbackHandler() {
  const { setUser } = useAuth();
  const router = useRouter();
  const theme = useTheme();

  useEffect(() => {
    async function completeLogin() {
      try {
        const res = await apiFetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });
        const data = await res.json();
        if (data.success && data.accessToken && data.user) {
          setAccessToken(data.accessToken);
          setUser(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
          router.push('/dashboard');
        } else {
          router.push('/login?error=SessionError');
        }
      } catch (err) {
        console.error('OAuth callback refresh failed:', err);
        router.push('/login?error=ServerError');
      }
    }
    completeLogin();
  }, [router, setUser]);

  return (
    <Card
      sx={{
        p: 5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        maxWidth: 400,
        textAlign: 'center',
        background: theme.palette.mode === 'dark' ? 'rgba(42, 42, 41, 0.65)' : 'rgba(255, 255, 255, 0.8)',
      }}
    >
      <CircularProgress color="primary" size={50} />
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
          Completing Login...
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Synchronizing your profile details from GitHub. Please do not close this window.
        </Typography>
      </Box>
    </Card>
  );
}

export default function OAuthCallbackPage() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 3,
      }}
    >
      <Suspense fallback={
        <Card sx={{ p: 5, textAlign: 'center', background: theme.palette.mode === 'dark' ? 'rgba(42, 42, 41, 0.65)' : 'rgba(255, 255, 255, 0.8)' }}>
          <CircularProgress color="primary" />
          <Typography variant="body2" sx={{ mt: 2 }} color="text.secondary">Loading credentials...</Typography>
        </Card>
      }>
        <CallbackHandler />
      </Suspense>
    </Box>
  );
}
