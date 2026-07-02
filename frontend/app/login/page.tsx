'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import { GitHub as GitHubIcon } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

function LoginForm() {
  const { login, user } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Check if we already have a user logged in, redirect to dashboard
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  // Display query errors if GitHub authentication failed
  useEffect(() => {
    const err = searchParams.get('error');
    if (err) {
      if (err === 'GitHubTokenError') setErrorMsg('Failed to exchange token with GitHub. Please check OAuth settings.');
      else if (err === 'GitHubProfileError') setErrorMsg('Could not fetch user details from GitHub.');
      else if (err === 'ServerError') setErrorMsg('Server error during GitHub OAuth callback.');
      else setErrorMsg('An authentication error occurred. Please try again.');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (!result.success) {
      setErrorMsg(result.message || 'Invalid email or password.');
    }
  };

  const handleGitHubLogin = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    window.location.href = `${apiUrl}/api/auth/github`;
  };

  return (
    <>
      <Navbar />
      <Container
        maxWidth="sm"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 'calc(100vh - 120px)',
          py: 4,
        }}
      >
        <Card
          sx={{
            p: { xs: 3, md: 5 },
            width: '100%',
            maxWidth: 450,
            background: theme.palette.mode === 'dark' ? 'rgba(42, 42, 41, 0.65)' : 'rgba(255, 255, 255, 0.75)',
            backdropFilter: 'blur(16px) saturate(180%)',
            border: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 900, mb: 1, letterSpacing: '-0.025em' }}>
              Welcome Back
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to manage your hackathon projects
            </Typography>
          </Box>

          {errorMsg && (
            <Alert severity="error" variant="filled" sx={{ borderRadius: 3 }}>
              {errorMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <TextField
              label="Email Address"
              type="email"
              variant="outlined"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              slotProps={{ input: { sx: { borderRadius: 3 } } }}
              required
            />
            <TextField
              label="Password"
              type="password"
              variant="outlined"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              slotProps={{ input: { sx: { borderRadius: 3 } } }}
              required
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              sx={{ py: 1.5 }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 1 }}>
            <Box sx={{ flex: 1, height: '1px', background: theme.palette.divider }} />
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              OR
            </Typography>
            <Box sx={{ flex: 1, height: '1px', background: theme.palette.divider }} />
          </Box>

          <Button
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<GitHubIcon />}
            onClick={handleGitHubLogin}
            sx={{ py: 1.5 }}
          >
            Continue with GitHub
          </Button>

          <Box sx={{ textAlign: 'center', mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Don&apos;t have an account?{' '}
              <Link href="/signup" style={{ color: theme.palette.primary.main, fontWeight: 700, textDecoration: 'none' }}>
                Sign Up
              </Link>
            </Typography>
          </Box>
        </Card>
      </Container>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <Box sx={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <Typography>Loading login page...</Typography>
      </Box>
    }>
      <LoginForm />
    </Suspense>
  );
}
