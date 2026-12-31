# ReliefLink — ত্রাণ সমন্বয়, এক প্ল্যাটফর্মে

> **SEU CS Spark 2026 · Hackathon Round 1 (Online Preliminary)**
> **Domain C — SDG 17: Partnerships for the Goals** · **UN Target 17.17** (*Effective public, public-private and civil society partnerships*)

ReliefLink is a shared flood-relief coordination platform for NGOs, volunteer collectives, student aid societies, and district coordinators in Bangladesh. Built with **Next.js App Router**, **HeroUI v3**, **Tailwind CSS v4**, **Leaflet + OpenStreetMap**, **Recharts**, and **Supabase (Postgres + Auth + RLS)**, it prevents aid duplication along main highways while exposing underserved interior and *char* areas in real time.

### Live Deployment (Vercel)

- **Live App:** <https://relieflink-bd.vercel.app>
- **Demo Sign In:** <https://relieflink-bd.vercel.app/login>
- **Public Coverage Map:** <https://relieflink-bd.vercel.app/map>
- **Live Documentation:** <https://relieflink-bd.vercel.app/docs>

---

## Table of Contents

- [1. Problem Statement & Solution](#1-problem-statement--solution)
- [2. Key Features & Route Map](#2-key-features--route-map)
- [3. Demo Accounts (Synthetic Credentials)](#3-demo-accounts-synthetic-credentials)
- [4. Tech Stack & Dependency Versions](#4-tech-stack--dependency-versions)
- [5. Architecture, Security & Project Structure](#5-architecture-security--project-structure)
- [6. Local Setup, Database & Verification](#6-local-setup-database--verification)
- [7. Simulated / Synthetic Data Disclosure](#7-simulated--synthetic-data-disclosure)
- [8. Third-Party Libraries, Services, Assets & AI Disclosures](#8-third-party-libraries-services-assets--ai-disclosures)
- [9. Known Limitations & Remaining Checklist](#9-known-limitations--remaining-checklist)

---

## 1. Problem Statement & Solution

During major flood responses in Bangladesh—such as the **August 2024 Feni and Noakhali floods**—independent NGOs, student clubs, volunteer teams, and local bodies often distribute relief simultaneously without a shared operational ledger. Accessible roadside shelters receive overlapping deliveries, while interior villages and river *char* unions go unreached, and surplus supplies stay isolated within individual groups.

### How ReliefLink Addresses This

| Capability | Purpose |
| --- | --- |
| **Live Coverage Map & Queue (`/`, `/map`)** | Color-codes monitored flood unions (**Uncovered 0%**, **Partial 1–69%**, **Covered ≥ 70%** by default over a configurable rolling window) with proportional markers, interactive popups, and a synchronized priority filter list. |
| **Advisory Duplicate Safeguard (`/deliveries`)** | Checks whether a union is already *Covered* or has another organization's *Planned* dispatch before saving, surfacing conflicting agency entries with a non-blocking **Cancel / Continue anyway** dialog. |
| **Resource Exchange Board (`/exchange`)** | Allows coordinators to publish surplus **Offers** or urgent **Requests**, claim open items from partner organizations, and mark fulfilled handoffs. |
| **Organization & Platform Audit Trail (`/activity`, `/admin/activity`)** | Records deliveries, exchange lifecycle transitions, and admin governance mutations into an append-only ledger with English/Bangla narration. |
| **Bilingual Interface (`EN` / `বাংলা`)** | One-click toggle (`relieflink_lang` cookie) switching UI text, charts, activity narrations, and numerals (`০–৯`) between English and Bangla (`SolaimanLipi`). |

---

## 2. Key Features & Route Map

| Route | Access | Summary |
| --- | --- | --- |
| `/` | Public | Relief overview with hero impact snapshot, district breakdown, duplicate-safeguard preview, uncovered priority queue, and partner roster. |
| `/map` | Public | Full interactive Leaflet/OpenStreetMap coverage explorer, status quick-pills, district/search filters, Bangla area spotlight strip, and mobile Map/List tabs. |
| `/docs` | Public | Live documentation, architecture & RLS reference, setup guide, copyable demo credentials, synthetic data & third-party/AI disclosures. |
| `/login` | Public | Role-based sign-in with quick-access synthetic demo selector (compact 2×2 role cards on mobile) and password visibility toggle. |
| `/dashboard` | Coordinator, Volunteer | Role-tailored operational hub showing KPI cards, Recharts coverage & supply-mix charts, pending confirmations, and exchange/uncovered queues. |
| `/deliveries` | Authenticated | Log *Planned* or *Delivered* relief dispatches with live area preview, duplicate-coverage warning modal, and one-click *Mark Delivered* action. |
| `/exchange` | Authenticated | Publish resource *Offers* / *Requests* (Coordinators & Admin), filter active board posts, and claim/fulfill cross-organization supplies (read-only view for Volunteers). |
| `/activity` | Coordinator, Volunteer | Organization-scoped, append-only activity timeline with operation filter, search, and bilingual narration. |
| `/admin` | Admin | Executive coordination dashboard with Recharts analytics, priority uncovered gaps, recent ledger entries, and quick module links. |
| `/admin/areas` | Admin | CRUD table + modal with OpenStreetMap/Nominatim place geocoding (`/api/geocode`) and manual coordinate fallback. |
| `/admin/organizations` | Admin | Manage partner NGOs, volunteer networks, and student clubs. |
| `/admin/users` | Admin | Create pre-confirmed user accounts, assign roles/organizations, reset passwords, and remove accounts. |
| `/admin/deliveries` | Admin | Cross-agency delivery moderation (reassign areas/orgs, edit quantities/dates/status, delete entries). |
| `/admin/exchange` | Admin | Moderate exchange board posts and configure `app_settings` (`coverage_window_days`, `covered_threshold_pct`). |
| `/admin/activity` | Admin | Platform-wide audit log supporting **Grouped by Organization** and **Chronological Feed** views. |

### API Endpoints

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/deliveries` | `GET`, `POST` | List session-scoped deliveries or create validated *Planned* / *Delivered* dispatches under the caller's organization. |
| `/api/deliveries/conflicts` | `POST` | Check active *Covered* status and partner *Planned* dispatches for an area before submission. |
| `/api/deliveries/[id]/deliver` | `POST` | Transition own organization's (or Admin's) *Planned* delivery to *Delivered* via `mark_delivered` RPC. |
| `/api/deliveries/[id]` | `PATCH`, `DELETE` | Admin-only delivery update and deletion endpoints. |
| `/api/geocode` | `GET` | Admin-authenticated OpenStreetMap Nominatim place search scoped to Bangladesh for human-readable area pinning. |

---

## 3. Demo Accounts (Synthetic Credentials)

Public self-signup is disabled. Pre-confirmed synthetic demo accounts (`lib/demo-seed.ts`, seeded via `npm run seed:users`) are ready for evaluation across all three roles:

| Role | Name | Email | Password | Organization |
| --- | --- | --- | --- | --- |
| **Admin** | Nadia Rahman (District Coordinator) | `admin@relieflink.demo` | `ReliefAdmin#2026` | Platform Admin (District-wide) |
| **Coordinator (Org A)** | Tariqul Islam | `coord.a@relieflink.demo` | `ReliefCoordA#2026` | Feni Youth Relief Network |
| **Coordinator (Org B)** | Farhana Akter | `coord.b@relieflink.demo` | `ReliefCoordB#2026` | Noakhali Volunteer Collective |
| **Volunteer (Org A)** | Mahmud Hasan | `volunteer.a@relieflink.demo` | `ReliefVolA#2026` | Feni Youth Relief Network |

> Note: Signing in at `/login` also provides a quick-fill card for each synthetic account above.

---

## 4. Tech Stack & Dependency Versions

### Runtime Dependencies (`package.json`)

| Package | Version | Role |
| --- | --- | --- |
| `next` | `^16.5.3` | React App Router framework, Server Components, Server Actions, API routes, and `proxy.ts` middleware |
| `react` / `react-dom` | `^19.3.1` | UI rendering runtime |
| `@heroui/react` / `@heroui/styles` | `^3.2.9` | Accessible UI primitives (cards, modals, dialogs, tables, drawers, selects, avatars, chips) |
| `react-aria` / `react-aria-components` | `^3.54.0` / `^1.23.0` | Keyboard navigation and ARIA focus management |
| `@internationalized/date` | `^3.12.4` | Locale-safe date handling |
| `@supabase/supabase-js` / `@supabase/ssr` | `^2.121.0` / `^0.12.7` | Postgres database access, Auth session cookies, RPCs, and Row Level Security |
| `leaflet` / `react-leaflet` | `^1.9.4` / `^5.0.0` | Interactive coverage map with OpenStreetMap raster tiles |
| `recharts` | `^3.11.3` | Responsive donut, timeline area, and category bar charts |
| `motion` | `^15.0.4` | Reduced-motion-aware reveal animations |
| `lucide-react` | `^1.97.0` | Interface iconography |
| `zod` | `^4.6.7` | Server/client schema validation |
| `server-only` | `^0.0.1` | Enforces server boundary on `SUPABASE_SERVICE_ROLE_KEY` helpers |

### Development & Testing Tooling

| Package | Version | Role |
| --- | --- | --- |
| `typescript` | `^6.0.3` | Strict static typechecking (`tsc --noEmit`) |
| `tailwindcss` / `@tailwindcss/postcss` | `^4.3.5` | Tailwind CSS v4 styling pipeline |
| `vitest` | `^5.1.2` | Fast unit testing suite (`npm run test:unit`) |
| `tsx` | `^4.23.18` | TypeScript script runner for seeding and demo reset |
| `eslint` / `eslint-config-next` | `^9.39.5` / `^16.5.3` | Linting and Next.js rules |
| `prettier` | `^3.10.3` | Code formatting |

---

## 5. Architecture, Security & Project Structure

### Directory Layout

```text
actions/              Server Actions (auth, deliveries, exchange, admin)
app/                  Next.js App Router pages, route groups ((public), (app), (admin)), API routes, not-found.tsx
components/           UI modules (activity, admin, auth, dashboard, deliveries, exchange, home, i18n, layout, map, motion, states)
docs/                 PRD.md, ARCHITECTURE.md, DESIGN.md, TASKS.md
lib/                  Auth/session helpers, domain logic, i18n dictionary, services, Supabase clients, Zod schemas, demo seed constants
public/images/        Local field photos (JPEG), synthetic portrait avatars, and partner SVG emblems
scripts/              Admin CLI scripts (seed-users.ts, reset-demo.ts)
supabase/             SQL schema, RLS policies, RPCs, activity_logs migration, seed.sql, and setup_all.sql
tests/unit/           Vitest unit test suites (coverage, conflicts, validation, admin/exchange, activity narrator, i18n)
proxy.ts              Request session refresh & route guard for protected /dashboard, /deliveries, /exchange, /activity, /admin/*
```

### Security Highlights

- **Server-enforced Row Level Security (RLS):** Enabled across `organizations`, `profiles`, `areas`, `deliveries`, `exchange_posts`, `app_settings`, and `activity_logs`.
- **Admin-only mutations:** Direct `UPDATE` and `DELETE` operations are blocked for non-admins at the Postgres policy level.
- **Narrow workflow RPCs (`SECURITY DEFINER`):** Non-admin status transitions (`mark_delivered`, `claim_post`, `fulfill_post`) validate caller role, organization ownership, and legal state transitions inside Postgres.
- **Append-only audit trail:** `activity_logs` revokes `anon` access and revokes client `INSERT`/`UPDATE`/`DELETE` from `authenticated`; records are inserted exclusively server-side via `SUPABASE_SERVICE_ROLE_KEY`, while `SELECT` is scoped to the caller's own organization (or all records for Admin).
- **Strict key isolation:** `SUPABASE_SERVICE_ROLE_KEY` lives exclusively in server-only modules (`lib/env.server.ts`, `lib/supabase/admin.ts`) and scripts—never exposed to browser bundles or prefixed with `NEXT_PUBLIC_`.
- **HTTP security headers:** Configured in `next.config.ts` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).

---

## 6. Local Setup, Database & Verification

### Prerequisites

- Node.js `20+` and `npm`
- A Supabase project (PostgreSQL + Auth) with **Allow new users to sign up** disabled under Authentication settings

### Setup Steps

1. **Install dependencies**

   ```pwsh
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in your Supabase keys:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

   > `.env.local` is gitignored and must never be committed.

3. **Apply Supabase SQL schema, RLS policies, RPCs, seed data & activity logs**

   Execute `supabase/setup_all.sql` in the Supabase SQL Editor (or run the ordered files in `supabase/migrations/` followed by `supabase/seed.sql` cleanly in SQL Editor):
   - `supabase/migrations/20261230000001_schema.sql`
   - `supabase/migrations/20261230000002_rls_and_rpcs.sql`
   - `supabase/seed.sql`
   - `supabase/migrations/20261231000001_activity_logs.sql`

4. **Seed pre-confirmed demo Auth users & reset demo data**

   ```pwsh
   npm run seed:users
   npm run reset:demo
   ```

5. **Run the development server**

   ```pwsh
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

### Scripts & Verification

```pwsh
npm run test:unit   # Run all 8 Vitest unit test suites (33 tests)
npm run typecheck   # Run TypeScript strict type checking (tsc --noEmit)
npm run lint        # Run ESLint across the repository
npm run build       # Create production Next.js build
npm run reset:demo  # Re-seed areas, orgs, deliveries, exchange posts, and demo users
```

---

## 7. Simulated / Synthetic Data Disclosure

- **Geographic references:** The 16 Feni and Noakhali unions/areas use real public upazila and place names with approximate OpenStreetMap coordinates for spatial clarity.
- **Operational figures are synthetic:** All `affected_households` counts, partner organizations (`Feni Youth Relief Network`, `Noakhali Volunteer Collective`, `SEU Student Aid Society`, `Coastal Care Bangladesh`, `Delta Medical & Water Trust`), relief deliveries, exchange posts, user accounts (`*.demo`), and seeded activity logs are **100% synthetic demonstration data**.
- **Zero real personal data:** No real beneficiary NIDs, phone numbers, medical records, or financial transactions are collected or stored anywhere in the platform.

---

## 8. Third-Party Libraries, Services, Assets & AI Disclosures

### Third-Party Libraries, APIs & Assets

| Resource | Provider / License | Usage & Attribution |
| --- | --- | --- |
| Map Tiles & Geocoding | OpenStreetMap / Nominatim (`© OpenStreetMap contributors`) | Interactive coverage map tiles in `CoverageMapCanvas.tsx` and admin address lookup via `/api/geocode`. |
| Database & Auth | Supabase (PostgreSQL, Auth, RLS) | Persistent storage, authentication, and server-enforced row access policies. |
| UI Components & Styling | HeroUI v3 (`@heroui/react`, `@heroui/styles`), React Aria, Tailwind CSS v4 | Component architecture, forms, modals, tables, drawers, and design tokens. |
| Visualizations & Motion | Recharts, Leaflet, React-Leaflet, Motion, Lucide Icons | Coverage status donut, timeline/category charts, geospatial pins, reduced-motion transitions, and SVG icons. |
| Fonts | Google Fonts (`Inter`, `Plus Jakarta Sans`), Maateen (`SolaimanLipi`) | English display/body typography and Bengali script rendering (`https://fonts.maateen.me/solaiman-lipi/font.css`). |
| Field & Avatar Visuals | Public flood relief photographs & generated/synthetic portrait avatars stored in `public/images/` | Editorial relief photography and non-identifying synthetic demo profile portraits/org SVGs. |

### Generative AI Contribution vs. Team Ownership

- **AI coding assistance:** Used during architecture drafting, UI component scaffolding, bilingual dictionary generation/translation review, test authoring, and documentation formatting.
- **Team engineering & verification ownership:** The team defined the Domain C (UN Target 17.17) problem scope, flood coordination rules, database schema and RLS security model, duplicate-advisory workflow, bilingual UX decisions (`SolaimanLipi`, `ReliefLink` brand retention, Bengali numerals, audit narrator tone), and verified all features against live Supabase, unit tests, TypeScript checks, linting, and production builds.

---

## 9. Known Limitations & Remaining Checklist

- **Simulated dataset only:** Coverage percentages and dispatch quantities represent seeded demo data rather than live government or NGO API feeds.
- **No offline/SMS ingestion or real payments:** Field teams require web connectivity; financial transactions and beneficiary PII are intentionally out of scope.
- **Remaining Round-1 checklist tasks (tracked in [`docs/TASKS.md`](docs/TASKS.md)):**
  - Live deployment verified online at <https://relieflink-bd.vercel.app> (`T10.1` `/docs` completed)
  - Playwright E2E acceptance test suite (`T9.1`)
  - GitHub Actions CI, CSP tuning, `npm audit`, and Lighthouse verification (`T1.3`, `T2.4`, `T9.2`)
  - Public walkthrough demo video (≤ 3:00) and final Round-1 portal submission before cutoff (`T10.2`, `T10.3`)
