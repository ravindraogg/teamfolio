'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import Navbar from '../../components/Navbar';

export default function PricingPage() {
  const theme = useTheme();
  const router = useRouter();
  const isDark = theme.palette.mode === 'dark';

  const features = [
    { name: 'Team names/slugs', free: '1', premium: 'Unlimited' },
    { name: 'Total projects (draft + published)', free: '4 max', premium: 'Unlimited' },
    { name: 'Projects visible on public team page', free: 'All owned (≤4)', premium: 'All owned' },
    { name: 'QR code generation', free: true, premium: true },
    { name: 'Auth (email + GitHub)', free: true, premium: true },
    { name: 'Explore/discovery listing', free: true, premium: true },
    { name: 'Theme (light/dark)', free: true, premium: true },
    { name: 'Branding ("Powered by Teamfolio")', free: 'Shown', premium: 'Removed' },
    { name: 'Page-view analytics', free: false, premium: 'Yes (future)' },
    { name: 'PDF export', free: false, premium: 'Yes (future)' },
  ];

  const renderIcon = (value: boolean | string) => {
    if (value === true) return <CheckCircleIcon color="success" />;
    if (value === false) return <CancelIcon color="disabled" />;
    return <Typography variant="body2" sx={{ fontWeight: 700 }}>{value}</Typography>;
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Box sx={{ flexGrow: 1, py: { xs: 8, md: 12 }, px: 2 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Typography variant="h2" sx={{ fontWeight: 900, mb: 2 }}>
              Simple, transparent pricing.
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
              Start building your hackathon portfolio for free. Upgrade to Premium when you need more power and unlimited projects.
            </Typography>
          </Box>

          <Grid container spacing={4} sx={{ justifyContent: 'center' }}>
            {/* Free Plan */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Card
                sx={{
                  p: 4,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 4,
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
                  boxShadow: 'none',
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>Free</Typography>
                <Typography variant="h3" sx={{ fontWeight: 900, mb: 3 }}>$0 <Typography component="span" variant="h6" color="text.secondary">/mo</Typography></Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 4, minHeight: 48 }}>
                  Perfect for hackers just starting out and building their first few showcases.
                </Typography>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4, flexGrow: 1 }}>
                  {features.map((f, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${theme.palette.divider}`, pb: 1 }}>
                      <Typography variant="body2" color="text.secondary">{f.name}</Typography>
                      <Box>{renderIcon(f.free)}</Box>
                    </Box>
                  ))}
                </Box>
                
                <Button variant="outlined" size="large" fullWidth onClick={() => router.push('/dashboard')}>
                  Continue with Free
                </Button>
              </Card>
            </Grid>

            {/* Premium Plan */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Card
                sx={{
                  p: 4,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 4,
                  border: `2px solid ${theme.palette.primary.main}`,
                  position: 'relative',
                  overflow: 'visible',
                  boxShadow: isDark ? '0 20px 40px rgba(99, 102, 241, 0.2)' : '0 20px 40px rgba(99, 102, 241, 0.1)',
                }}
              >
                <Box sx={{
                  position: 'absolute',
                  top: -15,
                  right: 20,
                  backgroundColor: theme.palette.primary.main,
                  color: '#fff',
                  px: 2,
                  py: 0.5,
                  borderRadius: 2,
                  fontWeight: 800,
                  fontSize: '0.85rem'
                }}>
                  RECOMMENDED
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 900, mb: 1, color: theme.palette.primary.main }}>Premium</Typography>
                <Typography variant="h3" sx={{ fontWeight: 900, mb: 3 }}>$9 <Typography component="span" variant="h6" color="text.secondary">/mo</Typography></Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 4, minHeight: 48 }}>
                  For serial hackers and builders who need unlimited showcases and custom branding.
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4, flexGrow: 1 }}>
                  {features.map((f, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${theme.palette.divider}`, pb: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{f.name}</Typography>
                      <Box>{renderIcon(f.premium)}</Box>
                    </Box>
                  ))}
                </Box>

                <Button variant="contained" size="large" fullWidth onClick={() => router.push('/checkout')}>
                  Upgrade to Premium
                </Button>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}
