import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Explore Hackathon Projects',
  description: 'Discover incredible hackathon projects built by talented teams. Browse by tech stack, achievement, or search for specific projects and teams.',
  openGraph: {
    title: 'Explore Hackathon Projects | Teamfolio',
    description: 'Discover incredible hackathon projects built by talented teams.',
  },
};

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
