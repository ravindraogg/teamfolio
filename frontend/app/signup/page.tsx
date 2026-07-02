'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

export default function SignupPage() {
  const { signup, user } = useAuth();
  const router = useRouter();
  const theme = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name || !email || !password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    const result = await signup(name, email, password);
    setLoading(false);
    if (!result.success) {
      setErrorMsg(result.message || 'Registration failed. Try a different email.');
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
              Create Account
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign up to showcase your hackathon wins
            </Typography>
          </Box>

          {errorMsg && (
            <Alert severity="error" variant="filled" sx={{ borderRadius: 3 }}>
              {errorMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <TextField
              label="Full Name"
              type="text"
              variant="outlined"
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              slotProps={{ input: { sx: { borderRadius: 3 } } }}
              required
            />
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
              label="Password (min. 6 characters)"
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
              {loading ? 'Creating Account...' : 'Sign Up'}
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
              Already have an account?{' '}
              <Link href="/login" style={{ color: theme.palette.primary.main, fontWeight: 700, textDecoration: 'none' }}>
                Login
              </Link>
            </Typography>
          </Box>
        </Card>
      </Container>
    </>
  );
}
