import { createTheme, ThemeOptions } from '@mui/material/styles';

// Extend the MUI Theme interface to support our custom glassmorphism and spatial design tokens
declare module '@mui/material/styles' {
  interface Theme {
    glass: {
      background: string;
      backdropFilter: string;
      border: string;
      boxShadow: string;
    };
    spatial: {
      cardHover: string;
      glowShadow: string;
    };
  }
  interface ThemeOptions {
    glass?: {
      background?: string;
      backdropFilter?: string;
      border?: string;
      boxShadow?: string;
    };
    spatial?: {
      cardHover?: string;
      glowShadow?: string;
    };
  }
}

export const getThemeOptions = (mode: 'light' | 'dark'): ThemeOptions => {
  const isDark = mode === 'dark';

  return {
    palette: {
      mode,
      primary: {
        main: isDark ? '#A78BFA' : '#7C3AED', // Vibrant purple for dark mode to pop on #1F1F1E
        light: isDark ? '#C4B5FD' : '#C4B5FD',
        dark: isDark ? '#7C3AED' : '#5B21B6',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: isDark ? '#2DD4BF' : '#0D9488', // Vibrant teal
        light: isDark ? '#5EEAD4' : '#5EEAD4',
        dark: isDark ? '#14B8A6' : '#115E59',
        contrastText: '#FFFFFF',
      },
      background: {
        default: isDark ? '#1F1F1E' : '#F3F4F6',
        paper: isDark ? 'rgba(42, 42, 41, 0.65)' : 'rgba(255, 255, 255, 0.7)',
      },
      text: {
        primary: isDark ? '#F5F5F4' : '#111827',
        secondary: isDark ? '#A8A29E' : '#4B5563',
      },
      divider: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    },
    typography: {
      fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontWeight: 800 },
      h2: { fontWeight: 700 },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: {
      borderRadius: 16, // Rounded corners (16-24px)
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? '#1F1F1E' : '#F3F4F6',
            backgroundImage: isDark
              ? 'radial-gradient(at 0% 0%, rgba(139, 92, 246, 0.07) 0px, transparent 50%), radial-gradient(at 50% 0%, rgba(20, 184, 166, 0.04) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(139, 92, 246, 0.04) 0px, transparent 50%)'
              : 'radial-gradient(at 0% 0%, rgba(196, 181, 253, 0.15) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(153, 246, 228, 0.15) 0px, transparent 50%)',
            backgroundAttachment: 'fixed',
            minHeight: '100vh',
            transition: 'background-color 0.3s ease, background-image 0.3s ease',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '10px 22px',
            backdropFilter: 'blur(4px)',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            '&.MuiButton-containedPrimary': {
              background: isDark
                ? 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)'
                : 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
              boxShadow: isDark
                ? '0 4px 14px 0 rgba(139, 92, 246, 0.3)'
                : '0 4px 14px 0 rgba(124, 58, 237, 0.2)',
              '&:hover': {
                boxShadow: isDark
                  ? '0 6px 20px 0 rgba(139, 92, 246, 0.45)'
                  : '0 6px 20px 0 rgba(124, 58, 237, 0.3)',
                transform: 'translateY(-1px)',
              },
            },
          },
          outlined: {
            borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
            color: isDark ? '#FFFFFF' : '#111827',
            '&:hover': {
              borderColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.25)',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            background: isDark ? 'rgba(42, 42, 41, 0.65)' : 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(12px) saturate(180%)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.06)',
            borderRadius: 12,
            transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: isDark
                ? '0 12px 40px 0 rgba(139, 92, 246, 0.15)'
                : '0 12px 40px 0 rgba(124, 58, 237, 0.1)',
              borderColor: isDark ? 'rgba(139, 92, 246, 0.3)' : 'rgba(124, 58, 237, 0.3)',
            },
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            opacity: 0.9,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
    },
    // Custom Tokens
    glass: {
      background: isDark ? 'rgba(42, 42, 41, 0.65)' : 'rgba(255, 255, 255, 0.7)',
      backdropFilter: 'blur(12px) saturate(180%)',
      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
      boxShadow: isDark
        ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
        : '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
    },
    spatial: {
      cardHover: 'translateY(-4px)',
      glowShadow: isDark
        ? '0 0 20px 2px rgba(139, 92, 246, 0.15)'
        : '0 0 20px 2px rgba(124, 58, 237, 0.08)',
    },
  };
};

export const getTheme = (mode: 'light' | 'dark') => {
  return createTheme(getThemeOptions(mode));
};
