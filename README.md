# FocusFlow AI 2.0

FocusFlow AI 2.0 is a productivity intelligence platform uniting daily activity logging, task and habit tracking, emotional reflection, analytics reports, and grounded AI coaching inside a calm, refined workspace.

This release introduces the **Dark Violet Luxury Intelligence** visual identity across both dark (primary) and light themes while preserving the full application architecture, layout structure, Supabase integration, database schema, Row Level Security policies, and AI functionality.

**Repository:** [https://github.com/pranavmoff/FocusFlow2.0](https://github.com/pranavmoff/FocusFlow2.0)

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-49375F?style=flat-square)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-49375F?style=flat-square)](https://react.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack_Start-1.168-49375F?style=flat-square)](https://tanstack.com/start)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-49375F?style=flat-square)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_16-49375F?style=flat-square)](https://supabase.com/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-49375F?style=flat-square)](https://aistudio.google.com/)

---

## Visual Identity — Dark Violet Luxury Intelligence

FocusFlow AI 2.0 replaces generic mint-purple gradients and heavy glassmorphism with crisp layered plum/violet surfaces, restrained lavender and orchid accents, and editorial typography.

### Color Tokens

| Role | Dark Theme (Primary) | Light Theme |
| :--- | :--- | :--- |
| Primary background | `#100D18` | `#F4F0F7` |
| Secondary background | `#171321` | `#FAF8FC` |
| Primary surface | `#1C1727` | `#FFFFFF` |
| Elevated surface | `#262033` | `#EDE6F2` |
| Secondary elevated surface | `#30253F` | `#E8E0EE` |
| Primary accent | `#9B83B9` | `#79618E` |
| Secondary accent | `#C3A9D9` | `#9277A9` |
| Muted lavender | `#79658F` | `#B5A1C5` |
| Deep violet | `#49375F` | `#49375F` |
| Primary text | `#F4EFFB` | `#30263B` |
| Secondary text | `#B9AEC9` | `#756A80` |
| Muted text | `#898093` | `#91869B` |
| Borders | `#342C40` | `#DDD3E5` |
| Subtle dividers | `#2B2535` | `#E7E0EB` |

### Typography

- **Headings:** Manrope (500, 600, 700)
- **Body & UI:** Inter (400, 500, 600, 700)
- **Metrics, dates & technical data:** Geist Mono (400, 500, 600) with `tabular-nums`

### Theme Previews

| Dark Mode (Primary) | Light Mode |
| :---: | :---: |
| ![FocusFlow AI 2.0 Landing Dark](docs/screenshots/v2/landing-dark.png) | ![FocusFlow AI 2.0 Landing Light](docs/screenshots/v2/landing-light.png) |
| ![FocusFlow AI 2.0 Auth Dark](docs/screenshots/v2/auth-dark.png) | ![FocusFlow AI 2.0 Auth Light](docs/screenshots/v2/auth-light.png) |

---

## Key Features

- **Dashboard**: 7-day rolling FocusFlow Score (0–100), persona readout, category breakdown, 14-day area trend, and 4-week constructive bar chart (theme-aware Recharts).
- **Activity Logging**: Fast logging with autocomplete suggestions, 24-hour daily validation cap, signed time corrections, search/category filters, sorting, and pagination.
- **Tasks & Subtasks**: Priority levels (`low` / `medium` / `high`), due dates, hour/minute estimates, nested subtasks, and a collapsible Completed archive with undo.
- **Goals**: Daily and weekly time targets auto-computed from matching logged activities or explicit activity overrides.
- **Habits & Streaks**: Curated habit library, custom scheduled habits (`daily`, `weekdays`, `weekends`, `weekly`), weekly check-in calendar, historical date inspection, and streak milestones.
- **Emotional Reflection**: 10 mood states with server-encrypted private reflection notes using PostgreSQL `pgcrypto`.
- **Productivity DNA**: 5-axis behavioral radar, archetype profile, monthly evolution timeline, and PNG card export (unlocks at 7 active days).
- **Life Story**: Weekly, monthly, and yearly grounded narratives with version archive and PNG share card export.
- **FocusFlow Wrapped**: Monthly, quarterly, and annual summaries exportable to PNG and PDF (unlocks at 30 active days).
- **Growth Timeline**: Deduplicated multi-source chronological feed with grouping and date/category filtering.
- **AI Productivity Simulator**: Interactive routine sliders projecting score, consistency, focus, and archetype shifts (unlocks at 21 active days).
- **Reports**: Weekly, monthly, and yearly breakdowns with area, donut, and horizontal bar charts plus PDF export.
- **AI Coach**: Streaming conversational mentorship powered by Google Gemini 2.5 Flash grounded in the user's last 30 days of activity.
- **Calendar**: Monthly FocusFlow Score heatmap with day-level modal summaries.
- **Settings & Profile**: Display name, timezone detection, notification preferences, password management, full JSON export, and account deletion.
- **Authentication**: Sign in, sign up, email verification landing page (anti-scanner safe), password recovery, and reset password flows.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, TypeScript 5.8 |
| Framework & Routing | TanStack Start & TanStack Router (file-based SSR/CSR + `createServerFn`) |
| Bundler & Server | Vite 7, Nitro 3 (Vercel & Cloudflare Module presets) |
| Styling | Tailwind CSS v4, Radix UI primitives, Lucide React |
| Backend & Database | Supabase (PostgreSQL 16, GoTrue Auth, RLS, `pgcrypto`) |
| AI | Google Gemini 2.5 Flash via `@ai-sdk/google` & Vercel AI SDK |
| Visualization & Exports | Recharts 2.15, `html2canvas-pro`, `jsPDF` |

---

## Local Setup

### Prerequisites

- **Node.js** `>= 22.12.0`
- **npm** `>= 10`
- A **Supabase** project (with migrations in `supabase/migrations/` applied)
- A **Google AI Studio** API key for Gemini features

### Installation

```bash
git clone https://github.com/pranavmoff/FocusFlow2.0.git
cd FocusFlow2.0
npm install
cp .env.example .env.local
```

Populate `.env.local` with your own Supabase and Gemini credentials, then start the dev server:

```bash
npm run dev
```

The app runs at `http://localhost:8080` by default.

### Environment Variables

See [`.env.example`](.env.example) for the complete template. Never commit `.env` or `.env.local`.

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Client & SSR | Your Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Client & SSR | Your Supabase anon/publishable key |
| `VITE_SITE_URL` | Client & Build | Canonical site URL used for auth redirects & SEO |
| `SUPABASE_URL` | Server-only | Supabase project URL for server functions |
| `SUPABASE_PUBLISHABLE_KEY` | Server-only | Supabase publishable key for auth middleware |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Admin key used strictly in `*.server.ts` / account deletion |
| `GEMINI_API_KEY` | Server-only | Google AI Studio API key for AI Coach, DNA, Story, Reports |
| `GEMINI_MODEL` | Server-only | Optional model override (defaults to `gemini-2.5-flash`) |

---

## Scripts

```bash
npm run dev       # Start Vite dev server
npm run build     # Build production client + Nitro server bundles
npm run preview   # Preview production build locally
npm run lint      # Run ESLint + Prettier checks
npx tsc --noEmit  # Run TypeScript type check
node --experimental-strip-types --test src/lib/phase*.test.ts  # Run unit tests
```

---

## Security & Privacy

- All server-only credentials (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`) are isolated inside server modules and never bundled into client JavaScript.
- PostgreSQL Row Level Security scopes every table strictly to `auth.uid() = user_id`.
- Emotional reflection notes are encrypted server-side before storage.
- Verification links use intermediate human-click confirmation pages to protect one-time OTP tokens from automated email scanners.

---

## Author

Designed and built by **Pranav M** ([@pranavmoff](https://github.com/pranavmoff)).
