import { Metadata } from 'next';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

interface Props {
  params: Promise<{ teamSlug: string }>;
  children: React.ReactNode;
}

interface TeamData {
  name: string;
  avatarUrl?: string;
  teamSlug: string;
}

interface TeamApiResponse {
  success: boolean;
  team: TeamData;
  projects: { projectName: string; tagline: string; techStack: string[] }[];
}

async function getTeamData(teamSlug: string): Promise<TeamData | null> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/projects/team/${teamSlug.toLowerCase()}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return null;
    const data: TeamApiResponse = await res.json();
    return data.success ? data.team : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { teamSlug } = await params;
  const team = await getTeamData(teamSlug);

  if (!team) {
    return {
      title: 'Team Not Found',
      description: 'The requested team profile could not be located on Teamfolio.',
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://teamfolio.app';

  return {
    title: `${team.name} (@${team.teamSlug}) — Hackathon Team Showcase`,
    description: `Browse the hackathon project showcase of ${team.name}. View their winning projects, tech stack, and team members.`,
    alternates: {
      canonical: `${siteUrl}/${teamSlug}`,
    },
    openGraph: {
      title: `${team.name} — Hackathon Team Showcase`,
      description: `Browse the hackathon project showcase of ${team.name}.`,
      type: 'profile',
      images: team.avatarUrl
        ? [{ url: team.avatarUrl, width: 400, height: 400, alt: team.name }]
        : undefined,
    },
    twitter: {
      card: 'summary',
      title: `${team.name} on Teamfolio`,
      description: `Browse hackathon projects by ${team.name}.`,
    },
  };
}

export default function TeamSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
