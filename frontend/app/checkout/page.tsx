'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import Navbar from '../../components/Navbar';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
        <Container maxWidth="sm">
          <Card
            sx={{
              p: 6,
              textAlign: 'center',
              borderRadius: 4,
              border: `1px solid ${theme.palette.divider}`,
              boxShadow: theme.palette.mode === 'dark' ? '0 10px 40px rgba(0,0,0,0.3)' : '0 10px 40px rgba(0,0,0,0.05)',
            }}
          >
            <Typography variant="h4" sx={{ fontWeight: 900, mb: 2 }}>
              Upgrade to Premium
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Payment integration is coming soon! For now, premium upgrades are processed manually. Please contact our support team or DM the admins to activate your Premium plan.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button variant="outlined" onClick={() => router.push('/pricing')}>
                Go Back
              </Button>
              <Button variant="contained" onClick={() => router.push('/dashboard')}>
                Continue to Dashboard
              </Button>
            </Box>
          </Card>
        </Container>
      </Box>
    </Box>
  );
}
