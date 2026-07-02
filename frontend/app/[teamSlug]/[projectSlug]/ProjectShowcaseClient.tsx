'use client';

import React, { useState, Component, ErrorInfo, ReactNode } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import { useTheme } from '@mui/material/styles';
import ReactMarkdown from 'react-markdown';
import StackIcon from 'tech-stack-icons';

interface SafeIconBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface SafeIconBoundaryState {
  hasError: boolean;
}

class SafeIconBoundary extends Component<SafeIconBoundaryProps, SafeIconBoundaryState> {
  public state: SafeIconBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): SafeIconBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Gracefully catch and log missing icons
    console.warn("StackIcon loading error:", error.message);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

export const SUPPORTED_ICONS = new Set([
  "11ty", "adobe", "adobefirefly", "adobeicon", "adobeillustrator", "ae", "affinity", "affinitydesigner", "affinityphoto", "affinitypublisher", "ai21labsai", "ai2ai", "ai360", "aihubmix", "aimass", "aionlabs", "airtable", "aistudio", "alacritty", "algolia", "algorand", "alibabacloud", "alpinejs", "amp", "amplitude", "amznwebserv", "analytics", "android", "angular", "angular17", "animaapp", "antd", "antgroup", "anthropic", "antigravity", "anyscale", "apache", "appwrite", "arc", "arceeai", "asana", "assemblyai", "astro", "atlassian", "atom", "augment", "auth0", "automatic", "avajs", "aws", "axiom", "axm", "axure", "aya", "azure", "azureai", "baaiai", "babel", "backbonejs", "baichuan", "baidu", "baiducloud", "baseui", "bash", "bedrock", "bilibiliai", "bing", "biomejs", "bitbucket", "bitnami", "blitz", "blueprintjs", "bolt", "bootstrap4", "bootstrap5", "brave", "brunch", "builder", "buildship", "bulmaui", "bunjs", "bytedance", "c#", "c++", "cakephp", "canva", "cassandradb", "centml", "cerebras", "chakraui", "chatglm", "chrome", "chromium", "circleci", "civitai", "claude", "clerk", "clickhouse", "clickup", "cline", "clojure", "cloudflare", "cloudinary", "codefresh", "codegeex", "codeigniter", "coderabbit", "cogvideo", "cogview", "colab", "comfyui", "commanda", "commandai", "convex", "copilotgithub", "copilotms", "coqui", "crewai", "crusoe", "crystal", "csharp", "css3", "cursor", "cypress", "dalle", "dart", "datadog", "dbrx", "deepcogitoai", "deepinfra", "deepmind", "deepseek", "deno", "digitalocean", "django", "dlang", "doc2x", "docker", "docsearch", "docusaurus", "dojo", "doubao", "dovetail", "dphnAIai", "drizzle", "ec2", "edge", "elastic", "electron", "elementui", "elevenlabsai", "elixir", "ember", "erlang", "esbuild", "eslint", "essentialaiai", "exa", "expo", "expressjs", "fabricjs", "fastgpt", "faunadb", "featherless", "figma", "firebase", "firefly", "firefox", "fireworks", "fishaudioai", "flask", "flutter", "flutterflow", "fluxai", "flyio", "framer", "gatsby", "gcloud", "gemini", "gemma", "git", "github", "gitlab", "glmvai", "go", "google", "gradio", "grafana", "grafbase", "graphite", "graphql", "greptile", "gridsome", "grok", "groq", "gruntjs", "gsap", "gsap2", "gulp", "hailuo", "haskell", "headlessui", "heroku", "hexo", "hhvm", "higress", "homebrew", "hono", "hotjar", "html5", "huggingface", "hugo", "hunyuan", "hyper", "hyper2", "hyperbolic", "i18next", "id", "ie", "iflytekcloud", "inceptionai", "infermatic", "infinigence", "inflectionai", "inkspace", "insomnia", "internlm", "invision", "ionic", "jamstack", "java", "jest", "jimeng", "jina", "jira", "jquery", "js", "jslint", "json", "kibana", "kimi", "kling", "kluster", "kolorsai", "kotlin", "kubernetes", "kwaikatai", "kwaipilotai", "langchain", "langfuse", "langgraph", "langsmith", "laravel", "leptonai", "less", "lightroom", "linear", "linux", "liquidaiai", "lit", "liveblocks", "livekit", "llamaindex", "llava", "logrocket", "lokalise", "longcatai", "lovable", "lua", "luma", "lunacy", "magicai", "make", "mariadb", "marionette", "markdown", "materialui", "meta", "metaai", "microsoft", "minimax", "miro", "mistral", "mobx", "mochajs", "modelscope", "modx", "moleculer", "mongock", "mongodb", "mongoose", "monica", "monogame", "moodle", "morphai", "motion", "mozilla", "msdos", "myshell", "mysql", "n8n", "nano", "nasm", "nats", "neo4j", "neon", "neovim", "nestjs", "net", "netbeans", "netbox", "netcore", "netlify", "netlify2", "networkx", "newrelic", "nextjs", "nextjs2", "nginx", "ngrok", "ngrx", "nhibernate", "nim", "nimble", "nitro", "nixos", "nodejs", "nodejs2", "nodemon", "nodered", "nodewebkit", "nomad", "norg", "notion", "nova", "novamodelai", "novelwriter", "novita", "nplcloud", "npm", "npm2", "npss", "nuget", "numpy", "nuxtjs", "nvidia", "oauth", "ocaml", "ohmyzsh", "okta", "ollama", "onedrive", "openai", "openal", "openapi", "openchat", "opencl", "opencode", "opencv", "opengl", "openstack", "opensuse", "opentelemetry", "opera", "opnsense", "oracle", "ory", "p5js", "packer", "palmai", "pandacss", "pandas", "passport", "payload", "perl", "perplexity", "pfsense", "phalcon", "phidata", "phindai", "phoenix", "photonengine", "photoshop", "php", "phpstorm", "pinia", "pixijs", "pixverse", "playwright", "plotly", "pm2", "pnpm", "podman", "poe", "poetry", "polygon", "portainer", "positron", "postcss", "postgresql", "posthog", "postman", "powershell", "ppio", "preact", "premierepro", "prestashop", "presto", "prettier", "primeng", "prisma", "processing", "processwire", "prolog", "prometheus", "protractor", "proxmox", "ps", "pugjs", "pulsar", "pulumi", "puppeteer", "purescript", "putty", "pwa", "pycharm", "pydanticai", "pypi", "pytest", "python", "pytorch", "pytorch3d", "qingyan", "qiniu", "qodana", "qt", "qtest", "quarkus", "quasar", "qwen", "qwik", "r", "rabbitmq", "racket", "radixui", "radstudio", "rails", "railway", "rancher", "raspberrypi", "ravendb", "reach", "react", "reactbootstrap", "reactnative", "reactnavigation", "reactquery", "reactrouter", "readthedocs", "realm", "rect", "redhat", "redis", "redux", "reduxsaga", "redwoodjs", "reflex", "relaceai", "remix", "render", "renpy", "replit", "resend", "rexx", "rider", "rocksdb", "rockylinux", "rollup", "roocode", "ros", "rovoai", "rspec", "rsshub", "rstudio", "ruby", "rubymine", "rust", "rwkv", "rxjs", "safari", "salesforce", "sambanova", "sanity", "sass", "scala", "scaleway", "scalingo", "scikitlearn", "sdl", "seaborn", "search1api", "segment", "selenium", "sema", "semanticui", "sensenova", "sentry", "sequelize", "serverless", "sfml", "shadcnui", "shopware", "shotgrid", "siliconcloud", "sketch", "sketch2", "skyworkai", "slack", "snowflake", "snyk", "socketio", "solidity", "solidjs", "sonarqube", "soraai", "sourceengine", "sourcetree", "spack", "spark", "spicedb", "spring", "spss", "spyder", "sqlalchemy", "sqldeveloper", "sqlite", "ssh", "stability", "stackblitz", "stackoverflow", "starship", "statecloud", "stenciljs", "stepfun", "stimulus", "storyblok", "storybook", "strada", "stream", "streamlit", "stripe", "styledcomponents", "stylelint", "stylus", "sublime", "subversion", "sulu", "supabase", "surrealdb", "sveltejs", "svgo", "swagger", "swift", "swiper", "symfony", "tRPC", "tailwindcss", "talos", "tanstack", "tanstack2", "targon", "tauri", "teamcity", "techstackicons", "teleport", "tencent", "tencentcloud", "tensorflow", "tenzir", "terraform", "terramate", "testrail", "tex", "thealgorithms", "threedsmax", "threejs", "thymeleaf", "tiangong", "tigerbeetle", "tii", "tinyhttp", "titaniumsdk", "tmux", "together", "tomcat", "tortoisegit", "towergit", "traefikmesh", "traefikproxy", "travis", "trello", "tripo", "turbo", "turborepo", "twilio", "twitter", "typeorm", "typescript", "typo3", "ubuntu", "udio", "unifiedmodelinglanguage", "unity", "unix", "unjs", "unrealengine", "unsplash", "unstructured", "upstage", "ur", "uv", "uwsgi", "v0", "v8", "vaadin", "vagrant", "vala", "vapor", "vault", "veevalidate", "vercel", "vertexai", "vertx", "vidu", "vim", "visualbasic", "visualstudio", "vite2", "vitejs", "vitess", "vitest", "vllm", "volcengine", "voyage", "vscode", "vscodium", "vsphere", "vuejs", "vuestorefront", "vuetify", "vulkan", "vyper", "waku", "web3js", "webassembly", "webflow", "webgpu", "weblate", "webpack", "webstorm", "wenxin", "windows11", "windows8", "windsurf", "wireguard", "wolfram", "woocommerce", "wordpress", "workersai", "xamarin", "xcode", "xd", "xinference", "xml", "xuanyuan", "yaml", "yarn", "yi", "yii", "yoga", "youtrack", "yuanbao", "yugabytedb", "yunohost", "zapier", "zeabur", "zed", "zend", "zhipu", "zig", "zod", "zola", "zsh", "zustand"
]);

export const getIconName = (tech: string) => {
  const normalized = tech.toLowerCase().trim();
  switch (normalized) {
    case 'next.js':
    case 'nextjs':
      return 'nextjs';
    case 'vue.js':
    case 'vuejs':
      return 'vuejs';
    case 'three.js':
    case 'threejs':
      return 'threejs';
    case 'node.js':
    case 'nodejs':
      return 'nodejs';
    case 'tailwind css':
    case 'tailwindcss':
      return 'tailwindcss';
    case 'postgressql':
    case 'postgresql':
    case 'postgres':
      return 'postgresql';
    case 'svelte':
      return 'sveltejs';
    case 'express':
    case 'express.js':
      return 'expressjs';
    default:
      return normalized.replace(/[^a-z0-9]/g, '');
  }
};

// Icons
import {
  GitHub as GitHubIcon,
  LinkedIn as LinkedInIcon,
  Language as LanguageIcon,
  WorkspacePremium as WorkspacePremiumIcon,
  Share as ShareIcon,
  FilePresent as FilePresentIcon,
  CalendarMonth as CalendarMonthIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';

interface Member {
  name: string;
  role: string;
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  avatarUrl?: string;
}

interface Project {
  _id: string;
  projectName?: string;
  teamName: string;
  tagline: string;
  teamPhotoUrl: string;
  hackathonName: string;
  hackathonDate: string;
  achievement: string;
  problemStatement: string;
  solutionOverview: string;
  architectureImageUrls: string[];
  demoVideoUrl: string;
  screenshotUrls: string[];
  githubRepoUrl: string;
  presentationUrl: string;
  techStack: string[];
  qrCodeUrl: string;
  slug: string;
  projectSlug?: string;
  members: Member[];
}

const getEmbedUrl = (url: string) => {
  if (!url) return '';
  if (url.includes('youtube.com/embed') || url.includes('player.vimeo.com') || url.includes('loom.com/embed')) {
    return url;
  }
  if (url.includes('youtube.com/watch')) {
    const videoId = url.split('v=')[1]?.split('&')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1]?.split('?')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  if (url.includes('loom.com/share')) {
    const videoId = url.split('loom.com/share/')[1]?.split('?')[0];
    return `https://www.loom.com/embed/${videoId}`;
  }
  return url;
};

export default function ProjectShowcaseClient({ project }: { project: Project }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!project.qrCodeUrl) return;
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';
    const fullQrUrl = project.qrCodeUrl.startsWith('http') ? project.qrCodeUrl : `${backendUrl}${project.qrCodeUrl}`;

    const link = document.createElement('a');
    link.href = fullQrUrl;
    link.download = `${project.projectSlug || project.slug}-qr.png`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getAchievementColor = (badge: string) => {
    switch (badge) {
      case 'Winner': return '#F59E0B'; // Gold
      case 'Runner-up': return '#14B8A6'; // Teal
      case 'Finalist': return '#3B82F6'; // Blue
      case 'Top 10': return '#8B5CF6'; // Purple
      default: return '#6B7280';
    }
  };

  const formattedDate = new Date(project.hackathonDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
  });

  const videoEmbedUrl = getEmbedUrl(project.demoVideoUrl);

  return (
    <Box sx={{ pb: 10 }}>
      {/* 1. HERO SECTION */}
      <Box
        sx={{
          position: 'relative',
          pt: { xs: 16, md: 26 },
          pb: { xs: 12, md: 18 },
          backgroundImage: project.teamPhotoUrl ? `url(${project.teamPhotoUrl})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: isDark
              ? 'linear-gradient(to bottom, rgba(11, 15, 25, 0) 0%, rgba(11, 15, 25, 0.4) 50%, rgba(11, 15, 25, 0.95) 100%)'
              : 'linear-gradient(to bottom, rgba(243, 244, 246, 0) 0%, rgba(243, 244, 246, 0.3) 50%, rgba(243, 244, 246, 0.9) 100%)',
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={4} sx={{ alignItems: 'center' }}>
            <Grid size={{ xs: 12, md: 8 }}>
              {/* Badge Row */}
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', mb: 3 }}>
                <Chip
                  icon={<WorkspacePremiumIcon sx={{ color: '#fff !important' }} />}
                  label={project.achievement}
                  sx={{
                    backgroundColor: getAchievementColor(project.achievement),
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '14px',
                    py: 2.2,
                    px: 1,
                    borderRadius: 3,
                    boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                  }}
                />
                <Chip
                  icon={<CalendarMonthIcon fontSize="small" sx={{ color: isDark ? '#ffffff !important' : '#0f172a !important' }} />}
                  label={`${project.hackathonName} • ${formattedDate}`}
                  variant="outlined"
                  sx={{
                    fontWeight: 600,
                    borderRadius: 3,
                    borderColor: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(15, 23, 42, 0.3)',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15, 23, 42, 0.05)',
                    color: isDark ? '#ffffff' : '#0f172a',
                  }}
                />
              </Box>

              {/* Title & Tagline */}
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: isDark ? '#A78BFA' : '#4C1D95',
                  mb: 1
                }}
              >
                Project Showcase by {project.teamName}
              </Typography>
              <Typography
                variant="h1"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: '2.8rem', md: '4rem' },
                  letterSpacing: '-0.03em',
                  lineHeight: 1.1,
                  mb: 2,
                  color: isDark ? '#FFFFFF' : '#0F172A',
                }}
              >
                {project.projectName || project.teamName}
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 400,
                  color: isDark ? 'rgba(255,255,255,0.7)' : '#334155',
                  lineHeight: 1.4,
                  maxWidth: 700,
                }}
              >
                {project.tagline}
              </Typography>
            </Grid>

            {/* Quick Share Right Side */}
            <Grid size={{ xs: 12, md: 4 }} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button variant="contained" startIcon={<ShareIcon />} onClick={handleCopyLink}>
                  {copied ? 'Copied Link!' : 'Share Page'}
                </Button>
                {project.githubRepoUrl && (
                  <Link href={project.githubRepoUrl} target="_blank" style={{ textDecoration: 'none' }}>
                    <Button variant="outlined" startIcon={<GitHubIcon />} color="inherit">
                      Repository
                    </Button>
                  </Link>
                )}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 2. MAIN GRID LAYOUT */}
      <Container maxWidth="lg" sx={{ mt: 8 }}>
        <Grid container spacing={5}>
          {/* Left Column: Details, Problem/Solution, Media */}
          <Grid size={{ xs: 12, md: 8 }} sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>

            {/* PROBLEM & SOLUTION SECTION */}
            <Grid container spacing={3}>
              <Grid size={{ xs: 12 }}>
                <Card
                  sx={{
                    p: 4,
                    borderColor: isDark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.1)',
                    background: isDark ? 'rgba(239, 68, 68, 0.02)' : 'rgba(239, 68, 68, 0.01)',
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 800, color: isDark ? '#FCA5A5' : '#EF4444', mb: 2 }}>
                    The Problem
                  </Typography>
                  <Typography variant="body1" component="div" sx={{ color: theme.palette.text.primary, lineHeight: 1.6 }}>
                    <ReactMarkdown>{project.problemStatement}</ReactMarkdown>
                  </Typography>
                </Card>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Card
                  sx={{
                    p: 4,
                    borderColor: isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.1)',
                    background: isDark ? 'rgba(16, 185, 129, 0.02)' : 'rgba(16, 185, 129, 0.01)',
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 800, color: isDark ? '#6EE7B7' : '#10B981', mb: 2 }}>
                    Our Solution
                  </Typography>
                  <Typography variant="body1" component="div" sx={{ color: theme.palette.text.primary, lineHeight: 1.6 }}>
                    <ReactMarkdown>{project.solutionOverview}</ReactMarkdown>
                  </Typography>
                </Card>
              </Grid>
            </Grid>

            {/* DEMO VIDEO EMBED */}
            {videoEmbedUrl && (
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
                  Product Demo Video
                </Typography>
                <Paper
                  sx={{
                    position: 'relative',
                    paddingBottom: '56.25%', // 16:9 aspect ratio
                    height: 0,
                    overflow: 'hidden',
                    borderRadius: 4,
                    border: `1px solid ${theme.palette.divider}`,
                    boxShadow: theme.palette.mode === 'dark' ? '0 12px 40px rgba(0,0,0,0.5)' : '0 12px 40px rgba(0,0,0,0.08)',
                  }}
                >
                  <iframe
                    src={videoEmbedUrl}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      border: 0,
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={`${project.projectName || project.teamName} Video Demo`}
                  />
                </Paper>
              </Box>
            )}

            {/* SYSTEM ARCHITECTURE */}
            {project.architectureImageUrls && project.architectureImageUrls.length > 0 && (
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
                  System Architecture
                </Typography>
                <Grid container spacing={2}>
                  {project.architectureImageUrls.map((url, index) => (
                    <Grid size={{ xs: 12 }} key={index}>
                      <Card sx={{ p: 2, background: 'transparent' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt="System Architecture Diagram"
                          style={{ width: '100%', height: 'auto', borderRadius: '12px' }}
                        />
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* SCREENSHOTS GALLERY */}
            {project.screenshotUrls && project.screenshotUrls.length > 0 && (
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
                  Product Screenshots
                </Typography>
                <Grid container spacing={2}>
                  {project.screenshotUrls.map((url, index) => (
                    <Grid size={{ xs: 12, sm: 6 }} key={index}>
                      <Card sx={{ p: 1, background: 'transparent' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Screenshot #${index + 1}`}
                          style={{ width: '100%', height: 'auto', borderRadius: '8px' }}
                        />
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Grid>

          {/* Right Column: Sidebar (Team, Tech, Links, QR) */}
          <Grid size={{ xs: 12, md: 4 }} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {/* TECH STACK CHIPS */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2, color: theme.palette.text.primary }}>
                Technology Stack
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {project.techStack.map((tech) => {
                  const iconName = getIconName(tech);
                  const hasIcon = SUPPORTED_ICONS.has(iconName);
                  return (
                    <Chip
                      key={tech}
                      label={tech}
                      avatar={
                        hasIcon ? (
                          <Box sx={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', ml: '6px !important' }}>
                            <SafeIconBoundary>
                              <StackIcon name={iconName} />
                            </SafeIconBoundary>
                          </Box>
                        ) : undefined
                      }
                      sx={{
                        fontWeight: 600,
                        borderRadius: 2,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                        border: `1px solid ${theme.palette.divider}`,
                        ...(hasIcon ? { pl: 0.5 } : {}),
                      }}
                    />
                  );
                })}
              </Box>
            </Card>

            {/* TEAM MEMBERS GRID */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2.5, color: theme.palette.text.primary }}>
                The Team
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {project.members && project.members.length > 0 ? (
                  project.members.map((member, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          src={member.avatarUrl || ''}
                          alt={member.name}
                          sx={{
                            width: 48,
                            height: 48,
                            border: `1.5px solid ${theme.palette.primary.main}`,
                          }}
                        >
                          {member.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {member.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {member.role}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Links icons */}
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {member.githubUrl && (
                          <Link href={member.githubUrl} target="_blank">
                            <IconButton size="small" color="inherit">
                              <GitHubIcon fontSize="small" />
                            </IconButton>
                          </Link>
                        )}
                        {member.linkedinUrl && (
                          <Link href={member.linkedinUrl} target="_blank">
                            <IconButton size="small" color="primary">
                              <LinkedInIcon fontSize="small" />
                            </IconButton>
                          </Link>
                        )}
                        {member.portfolioUrl && (
                          <Link href={member.portfolioUrl} target="_blank">
                            <IconButton size="small" color="secondary">
                              <LanguageIcon fontSize="small" />
                            </IconButton>
                          </Link>
                        )}
                      </Box>
                    </Box>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No members registered.
                  </Typography>
                )}
              </Box>
            </Card>

            {/* RESOURCE LINKS */}
            {(project.presentationUrl || project.githubRepoUrl) && (
              <Card sx={{ p: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2, color: theme.palette.text.primary }}>
                  Project Resources
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {project.githubRepoUrl && (
                    <Link href={project.githubRepoUrl} target="_blank" style={{ textDecoration: 'none' }}>
                      <Button variant="outlined" startIcon={<GitHubIcon />} fullWidth color="inherit">
                        Open GitHub Repository
                      </Button>
                    </Link>
                  )}
                  {project.presentationUrl && (
                    <Link href={project.presentationUrl} target="_blank" style={{ textDecoration: 'none' }}>
                      <Button variant="contained" startIcon={<FilePresentIcon />} fullWidth>
                        View Pitch Slides
                      </Button>
                    </Link>
                  )}
                </Box>
              </Card>
            )}

            {/* QR CODE GENERATOR CARD */}
            {project.qrCodeUrl && (
              <Card sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, alignSelf: 'flex-start' }}>
                  QR Showcase Link
                </Typography>
                <Box
                  sx={{
                    p: 1.5,
                    background: '#FFFFFF',
                    borderRadius: 3,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      project.qrCodeUrl.startsWith('http')
                        ? project.qrCodeUrl
                        : `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000'}${project.qrCodeUrl}`
                    }
                    alt="Project QR Code Link"
                    style={{ width: '150px', height: '150px', display: 'block' }}
                  />
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', px: 1 }}>
                  Scan this code to load this showcase page on your mobile device.
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadIcon />}
                  fullWidth
                  onClick={handleDownloadQr}
                >
                  Download QR Code
                </Button>
              </Card>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
