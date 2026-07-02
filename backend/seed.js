require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

const User = require('./src/models/User');
const Project = require('./src/models/Project');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/teamfolio';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

const seed = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB.');

    // Clear existing data
    console.log('Clearing existing collections...');
    await User.deleteMany({});
    await Project.deleteMany({});
    console.log('Collections cleared.');

    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Create a Seed User
    const passwordHash = await bcrypt.hash('password123', 10);
    const seedUser = await User.create({
      name: 'Alex Rivera',
      email: 'alex@teamfolio.com',
      password: 'password123', // hooks will auto-hash but we did it manually to verify or just let create handle it (pre-save handles it). We can pass plain string since UserSchema pre('save') hashes it!
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    });
    console.log(`Created seed user: ${seedUser.email}`);

    // Realistic Hackathon Projects
    const projectsData = [
      {
        teamName: 'AgroGuard AI',
        tagline: 'IoT-enabled edge intelligence for crop health monitoring and early pest detection',
        teamPhotoUrl: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80',
        hackathonName: 'Global GreenTech Hackathon 2026',
        hackathonDate: new Date('2026-04-12'),
        achievement: 'Winner',
        problemStatement: `Smallholder farmers lose up to 40% of their annual crop yields to pests and disease, which are often detected too late. Existing remote sensing tools are expensive, complex, and lack localized actionable insights. Farmers need an affordable, early-warning system that operates on simple hardware without continuous internet access.`,
        solutionOverview: `AgroGuard AI combines low-cost ESP32-CAM nodes placed in fields with an offline-first Edge Gateway. The edge device runs compressed TensorFlow Lite models to detect leaf anomalies in real-time. 

When a disease is spotted, it broadcasts alerts via LoRa to our centralized Progressive Web App (PWA). The platform provides immediate organic treatment recommendations and registers the outbreak on a shared regional tracking dashboard for community awareness.`,
        members: [
          {
            name: 'Alex Rivera',
            role: 'Lead ML Engineer',
            portfolioUrl: 'https://alexrivera.dev',
            githubUrl: 'https://github.com/alexrivera',
            linkedinUrl: 'https://linkedin.com/in/alexrivera',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          },
          {
            name: 'Marcus Chen',
            role: 'IoT Architect',
            portfolioUrl: 'https://marcuschen.dev',
            githubUrl: 'https://github.com/marcuschen',
            linkedinUrl: 'https://linkedin.com/in/marcuschen',
            avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
          },
          {
            name: 'Sophia Patel',
            role: 'Frontend Developer',
            portfolioUrl: 'https://sophiapatel.dev',
            githubUrl: 'https://github.com/sophiapatel',
            linkedinUrl: 'https://linkedin.com/in/sophiapatel',
            avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
          }
        ],
        techStack: ['Next.js', 'FastAPI', 'MongoDB', 'TensorFlow', 'IoT', 'TailwindCSS'],
        demoVideoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder embed
        githubRepoUrl: 'https://github.com/alexrivera/agroguard-ai',
        presentationUrl: 'https://alexrivera.dev/agroguard-pitch.pdf',
        architectureImageUrls: [
          'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'
        ],
        screenshotUrls: [
          'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80'
        ],
        isPublished: true,
      },
      {
        teamName: 'CareSphere',
        tagline: 'Decentralized electronic health records empowering patients with smart-contract consent',
        teamPhotoUrl: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80',
        hackathonName: 'Web3 Health Summit 2026',
        hackathonDate: new Date('2026-05-24'),
        achievement: 'Runner-up',
        problemStatement: `Patient health data is siloed across various clinics and hospitals, making it dangerous during emergencies and highly vulnerable to data breaches. Existing centralized record systems strip patients of ownership, offering zero control over who reads their private medical history.`,
        solutionOverview: `CareSphere is a fully decentralized record sharing network. Using Ethereum smart contracts and IPFS encryption, CareSphere enables patients to manage explicit, time-locked read permissions for individual healthcare providers. 

Doctors can query vital signs during emergencies using a secure QR passcode, while all data exchanges are permanently audited on-chain to prevent unauthorized viewing.`,
        members: [
          {
            name: 'Sarah Jenkins',
            role: 'Smart Contract Developer',
            portfolioUrl: 'https://sjenkins.eth',
            githubUrl: 'https://github.com/sjenkins',
            linkedinUrl: 'https://linkedin.com/in/sjenkins',
            avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
          },
          {
            name: 'Alex Rivera',
            role: 'Backend & Cryptography',
            portfolioUrl: 'https://alexrivera.dev',
            githubUrl: 'https://github.com/alexrivera',
            linkedinUrl: 'https://linkedin.com/in/alexrivera',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          }
        ],
        techStack: ['React', 'Node.js', 'Solidity', 'Ethereum', 'IPFS', 'MUI'],
        demoVideoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        githubRepoUrl: 'https://github.com/sjenkins/caresphere-dapp',
        presentationUrl: 'https://sjenkins.eth/caresphere-slides.pdf',
        architectureImageUrls: [
          'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80'
        ],
        screenshotUrls: [
          'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80'
        ],
        isPublished: true,
      },
      {
        teamName: 'EcoRoute',
        tagline: 'Dynamic route optimization saving fuel and carbon emissions for delivery fleets',
        teamPhotoUrl: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=800&q=80',
        hackathonName: 'Smart City Hackathon 2026',
        hackathonDate: new Date('2026-02-15'),
        achievement: 'Finalist',
        problemStatement: `Logistics operations account for over 10% of urban carbon emissions. Traditional GPS routers prioritize time or distance but ignore real-time elevation changes, vehicle load distributions, and stop-start fuel-loss patterns, leading to excessive carbon output.`,
        solutionOverview: `EcoRoute is a carbon-minimizing fleet router. Using a modified Dijkstra algorithm combined with historical traffic patterns and topography maps, EcoRoute calculates path options that save up to 15% in fuel consumption. 

A central administration board allows dispatchers to monitor carbon savings across their entire cargo fleet in real-time.`,
        members: [
          {
            name: 'Vikram Mehta',
            role: 'Backend Engineer',
            portfolioUrl: '',
            githubUrl: 'https://github.com/vikrammehta',
            linkedinUrl: 'https://linkedin.com/in/vikrammehta',
            avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
          },
          {
            name: 'Sophia Patel',
            role: 'UI Designer',
            portfolioUrl: 'https://sophiapatel.dev',
            githubUrl: 'https://github.com/sophiapatel',
            linkedinUrl: 'https://linkedin.com/in/sophiapatel',
            avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
          }
        ],
        techStack: ['React', 'Express', 'PostgreSQL', 'Google Maps API', 'Docker'],
        demoVideoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        githubRepoUrl: 'https://github.com/vikrammehta/ecoroute-optimizer',
        presentationUrl: '',
        architectureImageUrls: [],
        screenshotUrls: [
          'https://images.unsplash.com/photo-1524522173746-f628baad3644?auto=format&fit=crop&w=800&q=80'
        ],
        isPublished: true,
      },
      {
        teamName: 'FinFlow',
        tagline: 'AI-driven micro-savings and custom retirement funds built specifically for gig workers',
        teamPhotoUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80',
        hackathonName: 'Fintech Breakthrough Challenge 2026',
        hackathonDate: new Date('2026-03-01'),
        achievement: 'Top 10',
        problemStatement: `Gig workers (Uber drivers, freelancers) suffer from highly volatile monthly income, preventing them from setting up traditional recurring retirement contributions. Standard banking apps penalize low balances and offer no dynamic saving adaptations.`,
        solutionOverview: `FinFlow uses AI-driven cash flow analysis to forecast income fluctuations. It links to stripe or banking APIs and dynamically sweeps micro-savings (e.g. $1 to $5) into user-managed portfolio buckets during high-income days, pausing automatically during dry spells.`,
        members: [
          {
            name: 'Alex Rivera',
            role: 'Full Stack Engineer',
            portfolioUrl: 'https://alexrivera.dev',
            githubUrl: 'https://github.com/alexrivera',
            linkedinUrl: 'https://linkedin.com/in/alexrivera',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          }
        ],
        techStack: ['Next.js', 'Node.js', 'MongoDB', 'OpenAI API', 'Stripe'],
        demoVideoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        githubRepoUrl: 'https://github.com/alexrivera/finflow-app',
        presentationUrl: '',
        architectureImageUrls: [],
        screenshotUrls: [],
        isPublished: true,
      },
      {
        teamName: 'EduQuest',
        tagline: 'Multiplayer gamified classrooms turning standard physics syllabi into retro adventure RPGs',
        teamPhotoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
        hackathonName: 'EdTech Futures Hackathon 2026',
        hackathonDate: new Date('2026-01-20'),
        achievement: 'Participant',
        problemStatement: `Virtual schooling and heavy screen usage have severely degraded student attention spans. Interactive digital classrooms often consist of simple, dry multiple-choice quizzes that fail to foster collaborative problem-solving skills.`,
        solutionOverview: `EduQuest transforms high-school physics homework into team-based digital raid campaigns. Students form parties, customize pixel characters, and solve physical science challenges together (e.g. calculating gravity coefficients to launch in-game catapults) inside a real-time multiplayer RPG canvas.`,
        members: [
          {
            name: 'Chloe Zhao',
            role: 'Game Developer',
            portfolioUrl: 'https://chloezhao.io',
            githubUrl: 'https://github.com/chloezhao',
            linkedinUrl: 'https://linkedin.com/in/chloezhao',
            avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
          },
          {
            name: 'Marcus Chen',
            role: 'WebSocket Architect',
            portfolioUrl: 'https://marcuschen.dev',
            githubUrl: 'https://github.com/marcuschen',
            linkedinUrl: 'https://linkedin.com/in/marcuschen',
            avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
          }
        ],
        techStack: ['React', 'Express', 'Socket.io', 'Three.js', 'TailwindCSS'],
        demoVideoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        githubRepoUrl: 'https://github.com/chloezhao/eduquest-rpg',
        presentationUrl: '',
        architectureImageUrls: [],
        screenshotUrls: [],
        isPublished: false, // Seed one as draft to test dashboard filters!
      }
    ];

    console.log('Seeding projects...');
    for (const proj of projectsData) {
      // Slugify and make sure unique
      const baseSlug = proj.teamName.toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '');
      proj.slug = baseSlug;

      // Generate local QR Code image pointing to team page
      const publicUrl = `${FRONTEND_URL}/team/${proj.slug}`;
      const qrFilename = `qr-${proj.slug}.png`;
      const qrPath = path.join(uploadsDir, qrFilename);

      await QRCode.toFile(qrPath, publicUrl, {
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: 300
      });

      // Save relative path for local loading fallback
      proj.qrCodeUrl = `/uploads/${qrFilename}`;
      proj.owner = seedUser._id;

      await Project.create(proj);
      console.log(`- Seeded project: ${proj.teamName} (Slug: ${proj.slug})`);
    }

    console.log('Database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exit(1);
  }
};

seed();
