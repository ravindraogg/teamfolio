'use client';

import React, { useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';

function CallbackHandler() {
  const searchParams = useSearchParams();
  const { githubLogin } = useAuth();
  const theme = useTheme();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      githubLogin(token);
    }
  }, [searchParams, githubLogin]);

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
