'use client';

import React from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import {
  TravelExplore as TravelExploreIcon,
  SpaceDashboard as SpaceDashboardIcon,
  Groups as GroupsIcon,
  QrCode2 as QrCode2Icon,
  AutoAwesome as AutoAwesomeIcon,
} from '@mui/icons-material';
import Navbar from '../components/Navbar';

export default function LandingPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <>
      <Navbar />
      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        {/* Glow Effects */}
        <Box
          sx={{
            position: 'absolute',
            top: '20%',
            left: '10%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '40%',
            right: '10%',
            width: '500px',
            height: '500px',
            background: 'radial-gradient(circle, rgba(20, 184, 166, 0.12) 0%, transparent 70%)',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />

        {/* HERO HEADER */}
        <Container maxWidth="lg" sx={{ pt: { xs: 10, md: 16 }, pb: { xs: 8, md: 12 }, position: 'relative', zIndex: 1 }}>
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 0.8,
                borderRadius: 4,
                border: `1px solid ${theme.palette.divider}`,
                background: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                mb: 4,
              }}
            >
              <AutoAwesomeIcon sx={{ color: theme.palette.primary.main, fontSize: '16px' }} />
              <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.05em' }}>
                THE PORTFOLIO PLATFORM FOR HACKATHONS
              </Typography>
            </Box>

            <Typography
              variant="h1"
              sx={{
                fontWeight: 900,
                fontSize: { xs: '3rem', md: '5rem' },
                letterSpacing: '-0.04em',
                lineHeight: 1.05,
                mb: 3,
                color: theme.palette.text.primary,
              }}
            >
              Stop Pasting Resume Bullets.
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #14B8A6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Showcase Your Wins.
              </span>
            </Typography>

            <Typography
              variant="h5"
              color="text.secondary"
              sx={{
                fontWeight: 400,
                maxWidth: 700,
                mx: 'auto',
                lineHeight: 1.5,
                mb: 5,
                fontSize: { xs: '1.1rem', md: '1.3rem' },
              }}
            >
              Create one polished, glassmorphic public page for your hackathon project. Instantly generate downloadable QR codes and share premium link previews built for recruiters.
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, flexWrap: 'wrap' }}>
              <Link href="/explore" style={{ textDecoration: 'none' }}>
                <Button variant="contained" size="large" startIcon={<TravelExploreIcon />} sx={{ px: 4, py: 1.8, fontSize: '16px' }}>
                  Explore Showcases
                </Button>
              </Link>
              <Link href="/signup" style={{ textDecoration: 'none' }}>
                <Button variant="outlined" size="large" sx={{ px: 4, py: 1.8, fontSize: '16px' }}>
                  Create Your Page
                </Button>
              </Link>
            </Box>
          </Box>

          {/* FEATURES GRID */}
          <Grid container spacing={4} sx={{ mt: 6 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ p: 4, height: '100%' }}>
                <Box sx={{ color: theme.palette.primary.main, mb: 2 }}>
                  <GroupsIcon sx={{ fontSize: '40px' }} />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                  Credit Your Team
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Define roles and link member portfolios, GitHub repos, and LinkedIn profiles in a modern interactive card design.
                </Typography>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ p: 4, height: '100%' }}>
                <Box sx={{ color: theme.palette.secondary.main, mb: 2 }}>
                  <AutoAwesomeIcon sx={{ fontSize: '40px' }} />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                  Glassmorphic Design
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Impress recruiters with frosted-glass cards, soft depth shadows, dynamic neon borders, and rich 3D hover actions.
                </Typography>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ p: 4, height: '100%' }}>
                <Box sx={{ color: theme.palette.primary.main, mb: 2 }}>
                  <QrCode2Icon sx={{ fontSize: '40px' }} />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                  Printable QR Codes
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Automatically generate high-resolution QR codes pointing to your public URL. Perfect for placing on resume PDFs and pitch decks.
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </>
  );
}
