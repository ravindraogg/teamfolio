import type { Metadata } from 'next';
import './globals.css';
import ThemeRegistry from '../theme/ThemeRegistry';
import { AuthProvider } from '../context/AuthContext';
import { Agentation } from "agentation";

export const metadata: Metadata = {
  title: 'Teamfolio | Hackathon Team Showcase',
  description: 'Create and share stunning portfolio showcase pages for your hackathon projects instead of simple resume bullets.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          <AuthProvider>
            {children}
            {process.env.NODE_ENV === 'development' && <Agentation />}
          </AuthProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
