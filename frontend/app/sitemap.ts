import { MetadataRoute } from 'next';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://teamfolio.app';

interface Project {
  _id: string;
  projectSlug?: string;
  slug: string;
  updatedAt: string;
  owner?: {
    teamSlug?: string;
  };
}

interface PaginatedResponse {
  success: boolean;
  projects: Project[];
  pagination: {
    totalPages: number;
    totalResults: number;
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/explore`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  // Fetch all published projects for dynamic sitemap entries
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/projects?limit=1000&page=1`,
      { cache: 'no-store' }
    );
    const data: PaginatedResponse = await res.json();

    if (data.success && data.projects) {
      const projectRoutes: MetadataRoute.Sitemap = data.projects.map((project) => {
        const teamSlug = project.owner?.teamSlug || 'team';
        const projectSlug = project.projectSlug || project.slug;
        return {
          url: `${SITE_URL}/${encodeURIComponent(teamSlug)}/${encodeURIComponent(projectSlug)}`,
          lastModified: new Date(project.updatedAt),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        };
      });

      // Generate team page routes (deduplicated by team slug)
      const teamSlugs = new Set(
        data.projects
          .map((p) => p.owner?.teamSlug)
          .filter(Boolean) as string[]
      );
      const teamRoutes: MetadataRoute.Sitemap = Array.from(teamSlugs).map((slug) => ({
        url: `${SITE_URL}/${encodeURIComponent(slug)}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));

      return [...staticRoutes, ...teamRoutes, ...projectRoutes];
    }
  } catch (err) {
    console.error('Sitemap generation error:', err);
  }

  // Fallback: return static routes only if API fetch fails
  return staticRoutes;
}
