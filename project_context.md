# Project Context: Hackathon Team Showcase Platform

Reference this file alongside the agent prompt. It captures the "why" and constraints so the agent doesn't drift from intent across a long build.

## What this is

A platform where a hackathon team creates one public page for a completed project. Instead of putting "SIH 2025 Winner" on a resume, a team shares `platform.app/team/codexcreators` — a single polished link showing the problem, solution, architecture, demo, screenshots, GitHub, tech stack, and achievement.

Positioning: "Behance for hackathon projects" — presentation-first, not submission-first.

## Why this exists / competitive reality

- Devpost and Devfolio already give every hackathon project a public URL, team info, tech stack, demo video, and GitHub link. This platform is NOT filling an empty market — it's repositioning against them.
- The actual gap (if any): Devpost/Devfolio pages are built for judges *during* the event. This platform is built for recruiters and social sharing *after* the event — different visual language, different metadata priorities (OG tags, QR codes, resume-friendly framing).
- This is unproven. Treat the MVP as a validation tool, not a guaranteed win. Don't over-invest before real teams and real recruiters confirm it's worth clicking over a GitHub README.

## Explicitly out of scope for MVP (do not build unless told otherwise)

- Recruiter view analytics (can't reliably identify a "recruiter" anyway — this is vaporware until there's an identity-resolution plan)
- Judges' feedback fields (most hackathons never issue structured feedback — this field will sit empty)
- Certificate upload/verification
- Team matchmaking, hackathon hosting, or anything Devpost/Devfolio already does as an event platform
- Payments/monetization

## Product principles the agent should hold across the whole build

1. **The public showcase page is the product.** Every other screen (dashboard, auth, editor) exists only to produce a good public page. If a tradeoff has to be made under time pressure, protect the public page's quality first.
2. **OpenGraph/social preview correctness is non-negotiable.** The core use case is pasting a link into LinkedIn/X/WhatsApp/a resume PDF. If the preview card looks broken or generic, the product has failed at its one job.
3. **No empty-state ugliness.** A team that fills in 60% of the fields should still get a page that looks intentional, not full of "N/A" or blank boxes. Design the layout to gracefully hide missing sections rather than rendering placeholders.
4. **Glassmorphism is a surface treatment, not an excuse for poor information hierarchy.** Blur and translucency should never reduce text contrast/readability below WCAG AA. If MUI defaults fight the theme, fix the theme — don't ship low-contrast text.
5. **One project = one slug = one page.** Keep the data model simple. Don't add multi-project team dashboards, versioning, or org-level accounts until the single-project flow is proven.

## Known risks to keep in mind while building (not fixing now, just don't design against these)

- Chicken-and-egg: no distribution channel into hackathon organizers or recruiters yet. Don't build features that only make sense at scale (leaderboards, trending projects, org verification).
- No monetization plan. Don't gate core features behind payment infrastructure.

## Definition of done for this MVP

A user can: sign up → create a project → fill in all fields → publish → get a working `/team/:slug` URL with correct OG tags and a downloadable QR code → the page renders correctly with the glassmorphism theme even if several optional fields are empty.
