# Teamfolio Subscription Build Spec

## 1. Plan definition

| Feature | Free | Premium |
|---|---|---|
| Team names/slugs | 1 | Unlimited |
| Total projects (draft + published) | 4 max | Unlimited |
| Projects visible on public team page | All owned (≤4) | All owned |
| QR code generation | Yes | Yes |
| Auth (email + GitHub) | Yes | Yes |
| Explore/discovery listing | Yes | Yes |
| Theme (light/dark) | Yes | Yes |
| Branding ("Powered by Teamfolio") | Shown | Removed |
| Page-view analytics | No | Yes (future — not in this build) |
| PDF export | No | Yes (future — not in this build) |

This spec covers only the two gates you confirmed: **project count** and **team count**. Everything else stays as-is until you decide to build it — don't wire up UI for features that don't exist yet.

## 2. Reasoning — why these two gates specifically

- **Project cap at 4**: This is the only limit tied directly to something you've already built (project CRUD). It requires zero new UI states — a free user simply cannot exceed 4, so there's no locked/blurred-card logic, no partial-visibility edge case. Lowest engineering cost, clearest user story ("upgrade to add more").
- **Team cap at 1**: Enforces that Teamfolio's core pitch — one link, one identity, everything you've built — stays intact for free users. Gating multi-team creation behind premium also has a natural justification a user will accept: multiple team identities is a power-user / multi-hackathon-org use case, not a first-project use case.
- **Everything else stays free**: auth, QR codes, explore listing, and theming cost you infra/dev time regardless of tier, and gating them would break the core "share one link" loop the whole platform depends on for word-of-mouth. A broken or crippled free experience kills the network effect before it starts.

## 3. Data model changes

### User (or Team, depending on your current schema)
Add:
```js
plan: {
  type: String,
  enum: ['free', 'premium'],
  default: 'free',
}
```
Add this now, manually settable via DB/admin for testing. Payment integration (Stripe/Razorpay) is a separate build — don't block gating logic on having a payment processor wired up.

### No changes needed to Project or Team schemas themselves.
The limits are counts, not new fields on existing documents.

## 4. Backend enforcement (do this first — UI limits alone are not real limits)

### 4.1 Project creation (`POST /api/projects`)
Before insert:
```js
const projectCount = await Project.countDocuments({ owner: userId });
if (user.plan === 'free' && projectCount >= 4) {
  return res.status(403).json({
    success: false,
    code: 'PROJECT_LIMIT_REACHED',
    message: 'Free plan allows up to 4 projects. Upgrade to add more.',
  });
}
```
- Count includes drafts and published — both consume the cap.
- Use a specific `code`, not just a generic 403, so the frontend can map it to an upgrade modal instead of a raw error toast.

### 4.2 Team/slug creation
Before insert:
```js
const teamCount = await Team.countDocuments({ owner: userId });
if (user.plan === 'free' && teamCount >= 1) {
  return res.status(403).json({
    success: false,
    code: 'TEAM_LIMIT_REACHED',
    message: 'Free plan allows 1 team. Upgrade to create more.',
  });
}
```
- Enforce this at the API layer, not just by disabling a button in the dashboard. Anyone can hit the endpoint directly with a tool like curl/Postman.

### 4.3 Downgrade handling (you have not decided this yet — decide before shipping)
When a premium user's subscription lapses and they own >4 projects or >1 team, pick one:
- **Read-only overflow (recommended)**: projects/teams beyond the free cap become view-only — visible on dashboard, still publicly reachable at their URL, but can't be edited, and no new ones can be created until under the cap again.
- **Hard hide**: overflow projects/teams are unpublished automatically. Higher risk — breaks a shared link that's already on someone's resume or LinkedIn post, which is the worst possible failure mode for this specific product.
- **Force delete**: don't do this. Irreversible data loss on a billing event is a support nightmare and a trust-killer.

Recommendation: **read-only overflow**. It never breaks a link someone has already shared, which is the one thing this product cannot afford to break.

## 5. Frontend enforcement

### Dashboard
- Show a counter near the "New Project" button: `3/4 projects used` (free) or nothing (premium, unlimited).
- At 4/4: disable "New Project" button, replace with "Upgrade to add more projects" linking to a pricing/upgrade page.
- Same pattern for team creation: disable "Create new team" for free users who already own one, with an inline upgrade prompt.
- Catch `PROJECT_LIMIT_REACHED` / `TEAM_LIMIT_REACHED` error codes from the API and show the upgrade modal — don't rely solely on the button being disabled, since the backend check is the real gate and the frontend state could be stale.

### Team page (`/[teamSlug]`)
- No slicing or locked-card logic needed. Fetch and render all published projects for the team as-is; the cap upstream guarantees a free user never exceeds 4.

### Pricing/upgrade page
- New page needed: plan comparison table (mirrors section 1 above), single CTA to upgrade.
- Until payment integration exists, this can point to a manual/waitlist flow ("Upgrade requests processed manually — DM us") — don't block the gating logic build on having Stripe/Razorpay live.

## 6. Build order

1. Add `plan` field to User schema, default `'free'`.
2. Backend: project-count check on creation.
3. Backend: team-count check on creation.
4. Manually flip a test user to `'premium'` in the DB and verify both gates lift correctly.
5. Frontend: counters + disabled states + upgrade-prompt error handling.
6. Decide and implement downgrade behavior (recommend read-only overflow).
7. Pricing/upgrade page (can be static/manual initially).
8. Payment integration — separate task, not blocking any of the above.

## 7. Open item you still need to decide

Team cap of "unlimited" for premium was raised earlier as possibly unnecessary scope — splitting a user's work across multiple team identities works against the "one link, all my work" pitch. If you go ahead with it anyway, note that "unlimited teams" implies your `Team` model must already support one user owning many teams (each with independent members, not just the account owner) — confirm your current schema actually supports that before promising it as a premium feature. If it doesn't, this is a data-model change, not a subscription flag.