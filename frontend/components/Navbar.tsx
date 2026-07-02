'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import CircularProgress from '@mui/material/CircularProgress';
import { useTheme, Theme } from '@mui/material/styles';
import {
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
  Logout as LogoutIcon,
  SpaceDashboard as SpaceDashboardIcon,
  TravelExplore as TravelExploreIcon,
} from '@mui/icons-material';
import { useColorMode } from '../theme/ThemeRegistry';
import { useAuth } from '../context/AuthContext';

/** Shared glass-card treatment so every island reads as one family. */
const glassCard = (theme: Theme) => ({
  background: theme.palette.mode === 'dark' ? 'rgba(17, 24, 39, 0.6)' : 'rgba(255, 255, 255, 0.72)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: theme.palette.mode === 'dark' ? '0 8px 24px rgba(0,0,0,0.35)' : '0 8px 24px rgba(0,0,0,0.06)',
});

export default function Navbar() {
  const theme = useTheme();
  const { toggleColorMode, mode } = useColorMode();
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
  };

  const isActive = (path: string) => (path === '/explore' ? pathname === path : pathname.startsWith(path));

  const navButtonSx = (path: string) => ({
    ...glassCard(theme),
    borderRadius: 999,
    px: 2.5,
    py: 1,
    minWidth: 'auto',
    fontWeight: isActive(path) ? 700 : 500,
    color: isActive(path) ? theme.palette.primary.main : theme.palette.text.primary,
    textTransform: 'none' as const,
    '&:hover': {
      background: theme.palette.mode === 'dark' ? 'rgba(139, 92, 246, 0.12)' : 'rgba(124, 58, 237, 0.08)',
    },
  });

  return (
    <Box
      component="nav"
      sx={{
        position: 'sticky',
        top: 16,
        zIndex: theme.zIndex.drawer + 1,
        width: '100%',
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          {/* CARD 1: Brand — fills left space so the gap to the next card is always 1.5 */}
          <Link href="/" style={{ textDecoration: 'none', flexGrow: 1, minWidth: 0 }}>
            <Box
              sx={{
                ...glassCard(theme),
                borderRadius: 999,
                px: 3,
                py: 1.2,
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <Typography
                variant="h6"
                noWrap
                sx={{
                  fontWeight: 900,
                  letterSpacing: '.05rem',
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #14B8A6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Teamfolio
              </Typography>
            </Box>
          </Link>

          {/* Middle group: nav links, each its own card */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, order: { xs: 3, md: 0 } }}>
            {/* CARD 2: Explore */}
            <Link href="/explore" style={{ textDecoration: 'none' }}>
              <Button startIcon={<TravelExploreIcon />} sx={navButtonSx('/explore')}>
                Explore
              </Button>
            </Link>

            {/* CARD 3: Dashboard (only when signed in) */}
            {user && (
              <Link href="/dashboard" style={{ textDecoration: 'none' }}>
                <Button startIcon={<SpaceDashboardIcon />} sx={navButtonSx('/dashboard')}>
                  Dashboard
                </Button>
              </Link>
            )}
          </Box>

          {/* Right group: theme toggle + account, each its own card */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* CARD 4: Theme toggle */}
            <IconButton
              onClick={toggleColorMode}
              sx={{
                ...glassCard(theme),
                borderRadius: '50%',
                color: theme.palette.text.primary,
                width: 48,
                height: 48,
              }}
            >
              {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>

            {/* CARD 5: Account / Auth */}
            <Box
              sx={{
                borderRadius: 999,
                px: loading || user ? 0.75 : 1,
                py: 0.75,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {loading ? (
                <Box sx={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress size={20} color="inherit" />
                </Box>
              ) : user ? (
                <>
                  <IconButton
                    onClick={handleMenuClick}
                    size="small"
                    aria-controls={open ? 'account-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={open ? 'true' : undefined}
                  >
                    <Avatar
                      alt={user.name}
                      src={user.avatarUrl || ''}
                      sx={{
                        width: 38,
                        height: 38,
                        border: `2px solid ${theme.palette.primary.main}`,
                        boxShadow: mode === 'dark' ? '0 0 10px rgba(139, 92, 246, 0.3)' : 'none',
                      }}
                    >
                      {user.name.charAt(0)}
                    </Avatar>
                  </IconButton>
                  <Menu
                    anchorEl={anchorEl}
                    id="account-menu"
                    open={open}
                    onClose={handleMenuClose}
                    onClick={handleMenuClose}
                    slotProps={{
                      paper: {
                        sx: {
                          ...glassCard(theme),
                          borderRadius: 2,
                          mt: 1.5,
                          minWidth: 180,
                        },
                      },
                    }}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  >
                    <Box sx={{ px: 2, py: 1.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                        {user.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                        {user.email}
                      </Typography>
                    </Box>
                    <Box sx={{ borderBottom: `1px solid ${theme.palette.divider}`, my: 0.5 }} />
                    <Link href="/dashboard" style={{ textDecoration: 'none', color: 'inherit' }}>
                      <MenuItem onClick={handleMenuClose}>
                        <ListItemIcon>
                          <SpaceDashboardIcon fontSize="small" />
                        </ListItemIcon>
                        My Showcase
                      </MenuItem>
                    </Link>
                    <Link href="/profile" style={{ textDecoration: 'none', color: 'inherit' }}>
                      <MenuItem onClick={handleMenuClose}>
                        <ListItemIcon>
                          <Avatar
                            sx={{
                              width: 22,
                              height: 22,
                              fontSize: '11px',
                              bgcolor: 'transparent',
                              color: 'text.secondary',
                              border: '1.5px solid currentColor',
                            }}
                          >
                            U
                          </Avatar>
                        </ListItemIcon>
                        Profile Settings
                      </MenuItem>
                    </Link>
                    <MenuItem onClick={handleLogout}>
                      <ListItemIcon>
                        <LogoutIcon fontSize="small" />
                      </ListItemIcon>
                      Log Out
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Box sx={{ display: 'flex', gap: 1, px: 0.5 }}>
                  <Link href="/login" style={{ textDecoration: 'none' }}>
                    <Button variant="outlined" size="small" sx={{ borderRadius: 999, textTransform: 'none' }}>
                      Login
                    </Button>
                  </Link>
                  <Link href="/signup" style={{ textDecoration: 'none' }}>
                    <Button variant="contained" size="small" sx={{ borderRadius: 999, textTransform: 'none' }}>
                      Sign Up
                    </Button>
                  </Link>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}