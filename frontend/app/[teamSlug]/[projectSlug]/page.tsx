import React from 'react';
import { Metadata } from 'next';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import ProjectShowcaseClient from './ProjectShowcaseClient';
import { OG_FALLBACK_IMAGE } from '../../../utils/fallbackAssets';

interface Props {
  params: Promise<{ teamSlug: string; projectSlug: string }>;
}

async function getProject(teamSlug: string, projectSlug: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';
  try {
    const res = await fetch(`${apiUrl}/api/projects/team/${teamSlug.toLowerCase()}/${projectSlug.toLowerCase()}`, {
      cache: 'no-store', // Always get fresh data for showcase renders
    });
    
    if (!res.ok) {
      return null;
    }
    
    const data = await res.json();
    return data.success ? data.project : null;
  } catch (err) {
    console.error('Fetch project SSR error:', err);
    return null;
  }
}

// Generate Server-Side OpenGraph Metadata for SEO indexing and Social sharing card previews
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { teamSlug, projectSlug } = await params;
  const project = await getProject(teamSlug, projectSlug);

  if (!project) {
    return {
      title: 'Project Not Found | Teamfolio',
      description: 'The requested hackathon showcase page could not be located.',
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://teamfolio.app';

  return {
    title: `${project.projectName} | ${project.teamName} Showcase`,
    description: project.tagline,
    alternates: {
      canonical: `${siteUrl}/${teamSlug}/${projectSlug}`,
    },
    openGraph: {
      title: `${project.projectName} by ${project.teamName} - ${project.hackathonName} ${project.achievement}`,
      description: project.tagline,
      type: 'website',
      images: [
        {
          url: project.teamPhotoUrl || OG_FALLBACK_IMAGE,
          width: 800,
          height: 600,
          alt: project.teamName,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.projectName} by ${project.teamName} | Hackathon Win`,
      description: project.tagline,
      images: [project.teamPhotoUrl || OG_FALLBACK_IMAGE],
    },
  };
}

export default async function TeamShowcasePage({ params }: Props) {
  const { teamSlug, projectSlug } = await params;
  const project = await getProject(teamSlug, projectSlug);

  if (!project) {
    return (
      <>
        <Navbar />
        <Container maxWidth="sm" sx={{ py: 15, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontWeight: 900, mb: 2 }}>
            Showcase Not Found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            The hackathon project page you are looking for does not exist or has been deleted by its team.
          </Typography>
          <Link href="/explore" style={{ textDecoration: 'none' }}>
            <Button variant="contained">Back to Explore</Button>
          </Link>
        </Container>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <ProjectShowcaseClient project={project} />
    </>
  );
}
