# TASKS — ReliefLink

> Companion to `docs/PRD.md` (v1.0) and `docs/ARCHITECTURE.md` (v1.0).
> SEU CS Spark 2026 · Round 1 (Online Preliminary) · Hard commit cutoff: **31 Dec 2026, 6:00 PM (BST)**

**Working rules**
- Work strictly in build order. Complete all MVP blocks (Part 1) before touching anything in Later (Part 2).
- Commit after every completed task with a clear message so the GitHub repository maintains a progressive commit history from scratch (booklet §3.2).
- Never commit `.env.local`, real API keys, tokens, passwords, or real personal data.
- Push nothing after **31 Dec 2026, 6:00 PM (BST)** (zero tolerance; immediate disqualification).

---

## Part 1: MVP Tasks (in build order)

### Block 1 — Repo, Scaffold & First Deploy

- [x] **T1.1 — Create fresh repository & base Next.js project**
  - Create a brand-new GitHub repository (created after 30 Dec 2026, 6:00 PM BST; no copied/migrated code).
  - Initialize Next.js (App Router, TypeScript `strict`, Tailwind CSS v4), ESLint, Prettier, `.gitignore` (ignoring `.env.local`), and `.env.example` (variable names only: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
  - **Done when:** `npm run dev`, `npm run lint`, and `npm run typecheck` pass locally and the initial commit is pushed to GitHub.
  - *Status:* Fresh Git repository initialized on `main`, remote connected to `https://github.com/rifatt50/ReliefLink.git`, initial commit `afee9f6` created (`test:unit`, `lint`, `typecheck`, and `build` verified); pushing to GitHub alongside `README.md` update.

- [x] **T1.2 — Install HeroUI v3, configure CSS/fonts & base layout shell**
  - Install `@heroui/react` and `@heroui/styles`.
  - Wire `app/globals.css` with `@import "tailwindcss";` immediately followed by `@import "@heroui/styles";`.
  - Configure `next/font` with `Inter` and `Noto Serif Bengali`, and build the base `app/layout.tsx`, `Header.tsx`, and `Footer.tsx`.
  - **Done when:** a styled HeroUI `<Button>` and sample Bangla text render cleanly with no console/style errors and `npm run build` passes.
  - *Status:* Upgraded to `Inter` + `Plus Jakarta Sans` + `SolaimanLipi` Bengali webfont, mobile-responsive layout shell, horizontally swipeable mobile admin nav, and redesigned bilingual `app/not-found.tsx`.

- [ ] **T1.3 — Set up GitHub Actions CI & first Vercel deploy**
  - Add GitHub Actions workflow running `lint` → `typecheck` → `test:unit` (placeholder/initial script) → `build` on every push.
  - Connect repository to Vercel (function region `sin1`) and perform the initial deployment.
  - **Done when:** GitHub Actions CI is green on push and the live Vercel HTTPS URL loads.

---

### Block 2 — Supabase Database, RLS & Seed Data

- [x] **T2.1 — Create Supabase project & core schema migration**
  - Create Supabase project in Singapore (`ap-southeast-1`).
  - Add SQL migration in `supabase/migrations/` for:
    - Enums: `user_role` (`admin`, `coordinator`, `volunteer`), `item_category` (`food`, `water`, `medicine`, `hygiene`, `shelter`, `clothing`, `other`), `delivery_status` (`planned`, `delivered`), `post_type` (`offer`, `request`), `post_status` (`open`, `claimed`, `fulfilled`).
    - Tables: `organizations`, `profiles`, `areas`, `deliveries`, `exchange_posts`, `app_settings` (single row, defaults: `coverage_window_days = 7`, `covered_threshold_pct = 70`).
    - `CHECK` constraints (`quantity > 0`, `affected_households >= 0`, `households_reached >= 0`, valid `lat`/`lng` ranges).
    - Indexes: `deliveries(area_id, delivery_date)`, `deliveries(org_id)`, `deliveries(status)`, `exchange_posts(status)`.
    - View `area_coverage` (`security_invoker = true`) summarizing delivered `households_reached` within the coverage window and `planned_count` per area.
  - **Done when:** migration applies cleanly and all tables, enums, constraints, indexes, and `area_coverage` exist in Postgres.
  - *Status:* Applied to live Supabase project and verified (all 6 core tables + `area_coverage` returning 16 areas; extended with `supabase/migrations/20261231000001_activity_logs.sql` and `supabase/setup_all.sql` for append-only `activity_logs`).

- [x] **T2.2 — Add role helpers, RLS policies & workflow RPCs**
  - Add SQL migration for `SECURITY DEFINER` helpers `auth_role()` and `auth_org()` reading the caller's `profiles` row.
  - Enable RLS on every table and implement policies matching Architecture §5.3:
    - Public read on `areas`, `organizations`, `deliveries`, `area_coverage`, and `app_settings`.
    - Authenticated read on `exchange_posts`; own-row read on `profiles` (Admin reads all).
    - Insert on `deliveries` for Volunteer/Coordinator (own org only) and Admin; insert on `exchange_posts` for Coordinator (own org only) and Admin.
    - **UPDATE and DELETE restricted to Admin only** across tables.
  - Add narrow `SECURITY DEFINER` RPCs for workflow actions (PRD A6): `mark_delivered(delivery_id)`, `claim_post(post_id)`, and `fulfill_post(post_id)`.
  - **Done when:** RLS is enabled on all tables, direct non-admin UPDATE/DELETE is rejected at the DB level, and the 3 RPCs enforce role, org, and status transitions.
  - *Status:* Applied and verified live (`anon` isolation, non-admin UPDATE/DELETE blocked, cross-org insert blocked, `mark_delivered`, `claim_post`, and `fulfill_post` verified).

- [x] **T2.3 — Create synthetic seed data, demo users & reset script**
  - Write `supabase/seed.sql` with synthetic data: 5 organizations, 15–20 Feni and Noakhali areas (public place names, approximate coordinates, synthetic affected household counts), deliveries covering all 3 statuses (*Uncovered*, *Partial*, *Covered*) plus ≥ 1 duplicate-warning scenario, and sample exchange posts.
  - Disable public signup in Supabase Auth settings.
  - Write `scripts/seed-users.ts` (using service role key) to create pre-confirmed demo accounts: **Admin**, **Coordinator — Org A**, **Coordinator — Org B**, **Volunteer — Org A**, and matching `profiles` rows.
  - Write `scripts/reset-demo.ts` to restore demo data back to the seeded state.
  - **Done when:** `seed.sql` + `seed-users.ts` populate all 3 coverage statuses and all 4 demo accounts, public signup is disabled, and `reset-demo.ts` cleanly resets the data.
  - *Status:* Seeded and verified live via `npm run reset:demo` (7 uncovered, 5 partial, 4 covered; all 4 demo logins verified). Reminder: confirm **Allow new users to sign up** is turned off in Supabase Auth Settings.

- [ ] **T2.4 — Add Supabase client helpers & configure environment variables**
  - Create `lib/supabase/server.ts`, `lib/supabase/client.ts`, and `lib/supabase/admin.ts` (marked `server-only`, using `SUPABASE_SERVICE_ROLE_KEY`).
  - Set env vars in local `.env.local` and Vercel project settings.
  - **Done when:** a Server Component reads seeded areas both locally and on Vercel without exposing `SUPABASE_SERVICE_ROLE_KEY` to the browser.
  - *Status:* Local `.env.local` and Supabase helpers verified; Vercel env vars pending deployment (`T1.3`).

---

### Block 3 — Domain Logic, Validation & Auth (`F1`)

- [x] **T3.1 — Implement pure domain rules, Zod schemas & Vitest unit tests**
  - Implement `lib/domain/coverage.ts` (Uncovered = 0%, Partial = 1–69%, Covered = ≥70% of affected households within window) and `lib/domain/conflicts.ts` (conflict if target area is *Covered* or another org has a *Planned* delivery within window).
  - Define Zod schemas in `lib/validation/` mirroring DB constraints for deliveries, areas, organizations, exchange posts, and settings.
  - Set up Vitest (`npm run test:unit`) with unit tests covering coverage boundaries (0%, 69%, 70%), conflict detection, and Zod validation rules.
  - **Done when:** `npm run test:unit` passes all boundary, conflict, and schema validation tests.
  - *Status:* Built (`coverage.ts`, `conflicts.ts`, `activity.ts`, `dashboard-metrics.ts`, Zod schemas) and verified with 6 Vitest suites / 26 passing tests.

- [x] **T3.2 — Implement Auth, session middleware, login & role dashboard (`F1`)**
  - Implement `lib/auth/` (`getSession`, `requireRole`) and `middleware.ts` to refresh Supabase cookies and protect `/dashboard`, `/deliveries`, `/exchange`, and `/admin/*` (unauthenticated → `/login`; non-admin on `/admin/*` → `/dashboard`).
  - Build `app/login/page.tsx` (HeroUI `Form`, `TextField`, `Button`, `FieldError`), logout action, and role-aware `app/(app)/dashboard/page.tsx`.
  - **Done when:** **F1-a, F1-b, F1-c** pass (all 4 demo accounts log in immediately without signup/verification, Volunteer is blocked from `/admin/*`, and unauthenticated users are redirected to `/login` while public routes remain accessible).
  - *Status:* Built (`lib/auth/session.ts`, `proxy.ts`, `lib/supabase/proxy.ts`, `actions/auth.ts`, mobile-fitted `/login` with compact 2×2 role selector, role-aware `/dashboard` redirecting admins to `/admin`); all 4 demo logins verified against Supabase.

---

### Block 4 — Delivery Logging & Duplicate Warning (`F3`, `F5`)

- [x] **T4.1 — Implement delivery & conflict Server Actions (`F3`, `F5`)**
  - Implement `actions/deliveries.ts`: `checkConflicts(areaId)`, `createDelivery(data)`, and `markDelivered(deliveryId)`.
  - Enforce Zod validation, `requireRole(['coordinator', 'volunteer', 'admin'])`, RLS-enforced insert under user's org, `mark_delivered` RPC call, and `revalidatePath` for `/map`, `/deliveries`, `/dashboard`, and `/`.
  - **Done when:** valid entries save under the caller's org, invalid quantity (≤ 0) or missing area returns validation errors (**F3-b**), and `markDelivered` works only on the caller's org's *Planned* entries (**F3-c**).
  - *Status:* Built (`lib/services/deliveries.ts`, `actions/deliveries.ts`, `/api/deliveries/*` routes) and verified live against Supabase (Zod validation unit tests, RLS org-scoped insert, cross-org block, and `mark_delivered` RPC).

- [x] **T4.2 — Build `/deliveries` page, `DeliveryForm` & `ConflictDialog` (`F3`, `F5`)**
  - Build `components/deliveries/DeliveryForm.tsx` (HeroUI `Form`, `Select`, `NumberField`, `DatePicker`, `FieldError`) and `components/deliveries/ConflictDialog.tsx` (HeroUI `AlertDialog` listing conflicting orgs' entries with *Cancel* and *Continue anyway* actions).
  - Build `app/(app)/deliveries/page.tsx` showing the form, own-organization delivery list with *Mark Delivered* button for *Planned* entries, and HeroUI `Toast` feedback.
  - **Done when:** **F3-a, F3-b, F3-c, F5-a, F5-b** pass end-to-end (conflict dialog triggers when planning for a *Covered* or other-org *Planned* area; *Uncovered* area saves directly without warning; marker/status updates after *Delivered*).
  - *Status:* Built mobile-responsive `DeliveryForm`, `ConflictDialog`, `DeliveriesTable`, and `/deliveries` with live overlap checks, RPC transitions, and automatic activity logging.

---

### Block 5 — Coverage Map, Filterable List & Public Dashboard (`F4`, `F7`)

- [x] **T5.1 — Build `CoverageMap`, `Legend`, `StatusChip` & filterable area list (`F4`)**
  - Install `leaflet`, `react-leaflet`, and `@types/leaflet`.
  - Build `components/map/CoverageMap.tsx` loaded via `next/dynamic({ ssr: false })` using OpenStreetMap tiles with © OpenStreetMap contributors attribution.
  - Define one shared status colour constant (red = Uncovered, amber = Partial, green = Covered) used across markers, `components/layout/StatusChip.tsx`, and `components/map/Legend.tsx` (colour + text label).
  - Clicking a marker opens a popup showing area details and contributing/planned organizations.
  - Build the synchronized area list with status and district filters, and HeroUI `Tabs` to toggle map/list on mobile.
  - **Done when:** **F4-a, F4-b** pass on desktop and mobile with zero SSR/hydration errors.
  - *Status:* Built (`CoverageMap`, `CoverageMapCanvas` with proportional halo markers & Bangla popups/tooltips, `CoverageExplorer` with spotlight strip & mobile tabs, `Legend`, `StatusChip`).

- [x] **T5.2 — Build `/map` (`F4`) & Public Dashboard `/` (`F7`)**
  - Build `app/(public)/map/page.tsx` displaying the full interactive coverage map and filterable list.
  - Build `app/(public)/page.tsx` (no login required): summary HeroUI `Card` and `Meter` stats (total deliveries, households reached, area counts by status), list of *Uncovered* areas, read-only coverage map, and clear simulated/synthetic-data label.
  - **Done when:** **F7-a** passes while logged out and all public metrics and uncovered areas match the database.
  - *Status:* Built & verified responsive across desktop and mobile (`HeroSection`, `MetricsStrip`, `CoordinationStory`, `RoleWorkflowSection`, `Reveal`, real 2024 flood relief imagery in `public/images/`, live `/map` explorer).

---

### Block 6 — Admin Panel (`F2`)

- [x] **T6.1 — Implement Admin-only CRUD Server Actions (`F2`)**
  - Implement `actions/admin.ts` with `requireRole(['admin'])` for creating, editing, and deleting `areas`, `organizations`, `deliveries`, `exchange_posts`, updating `app_settings`, and managing users/roles via `lib/supabase/admin.ts`.
  - **Done when:** any non-admin call is rejected (**F2-c**), invalid inputs return Zod errors, and valid Admin mutations revalidate public and app views.
  - *Status:* Built (`actions/admin.ts`, `lib/services/admin.ts`, `app/api/deliveries/[id]/route.ts`, `app/api/geocode/route.ts`, `lib/validation/admin.ts`) with role enforcement and audit logging.

- [x] **T6.2 — Build `/admin/*` management pages (`F2`)**
  - Build `app/(admin)/admin/` subpages (`areas`, `organizations`, `users`, `deliveries`, `exchange`) using HeroUI `Table`, `Pagination`, `SearchField`, and create/edit/delete forms with validation.
  - Verify no edit or delete buttons/actions are exposed in the UI for Coordinator or Volunteer roles.
  - **Done when:** **F2-a, F2-b, F2-c** pass (Admin adds a valid area → appears on `/map` as red *Uncovered*; empty name/negative households rejected; Coordinator sees no edit/delete UI and API/action returns 403/denied).
  - *Status:* Built responsive `/admin` overview + 6 modules (`areas`, `organizations`, `users`, `deliveries`, `exchange`, `activity`) using HeroUI `Modal` dialogs, address geocoding in `AreasManager`, sticky table headers, and swipeable mobile tabs.

---

### Block 7 — Resource Exchange Board (`F6`)

- [x] **T7.1 — Implement Exchange Server Actions & `/exchange` page (`F6`)**
  - Implement `actions/exchange.ts` (`createPost`, `claimPost`, `fulfillPost`) with Zod validation, `requireRole(['coordinator', 'admin'])`, and calls to `claim_post` / `fulfill_post` RPCs.
  - Build `app/(app)/exchange/page.tsx`, `components/exchange/PostForm.tsx` (*Offer* / *Request*, item category, quantity, optional area), and `components/exchange/PostCard.tsx` (HeroUI `Card`, `Chip`, `Button`) allowing another org's Coordinator to *Claim* an open post and the posting org's Coordinator to mark a claimed post *Fulfilled*.
  - **Done when:** **F6-a, F6-b** pass end-to-end across Org A and Org B Coordinator accounts.
  - *Status:* Built (`lib/services/exchange.ts`, `actions/exchange.ts`, `PostForm`, `ExchangeBoard`, `/exchange`) with PostgREST FK joins, workflow RPCs, activity logging, and unit-tested Zod schemas.

---

### Block 8 — English / Bangla UI Toggle (`F9` — *drop first if short on time*)

- [x] **T8.1 — Implement `en`/`bn` dictionary, `LanguageToggle` & parity test (`F9`)**
  - Create `lib/i18n/en.json`, `lib/i18n/bn.json`, `getDictionary()`, and `t()` helper translating UI navigation, buttons, form labels, status badges, and warning messages (English default; dynamic area/org names stay untranslated).
  - Build `components/layout/LanguageToggle.tsx` setting the `lang` cookie (`en` | `bn`), updating `<html lang>`, and calling `router.refresh()`.
  - Add Vitest key-parity test ensuring every key in `en.json` exists in `bn.json`.
  - **Done when:** **F9-a** passes (one click switches UI text to Bangla and persists on page reload) and the key-parity unit test passes.
  - *Status:* Built full typed bilingual dictionary (`lib/i18n/dictionary.ts`), `LanguageProvider`, `LanguageToggle`, cookie persistence (`relieflink_lang`), SolaimanLipi Bengali typography, Bengali numerals (`০-৯`), and key-parity + pure-Bengali tests (`tests/unit/i18n.test.ts`).

---

### Block 9 — Quality, Security & Automated Tests

- [ ] **T9.1 — Write Playwright E2E acceptance suite & security checks**
  - Add `tests/e2e/` Playwright specs covering all PRD §7 acceptance tests (**F1-a** through **F9-a**) against `BASE_URL` (local and deployed) using demo credentials.
  - Include automated security assertions verifying non-admin edit/delete returns denied/403 and unauthenticated `anon` writes are blocked by RLS.
  - **Done when:** `scripts/reset-demo.ts` + `npm run test:e2e` pass reliably against both local and live URLs.

- [ ] **T9.2 — Security headers, audit, responsiveness & Lighthouse check**
  - Configure security headers in `next.config` (CSP allowing OpenStreetMap tiles and Supabase, `X-Frame-Options`, `Referrer-Policy`, `X-Content-Type-Options`).
  - Run `npm audit` and verify no high/critical vulnerabilities, no committed secrets/credentials, and no real personal data anywhere in the repository or seed data.
  - Test desktop and mobile viewports (no overflow, map + list tabs usable on mobile) and tune Lighthouse scores.
  - **Done when:** headers are verified on the live HTTPS response, `npm audit` is clean of high/critical issues, mobile layout is clean, and Lighthouse Performance & Accessibility score ≥ 90 on `/`.
  - *Status:* Full desktop & mobile responsiveness completed and base security headers configured in `next.config.ts`; CSP header tuning, `npm audit`, and live Lighthouse ≥ 90 check pending deployment.

---

### Block 10 — Documentation, Video & Submission (`F8`)

- [x] **T10.1 — Build live `/docs` page (`F8`) & finalize `README.md`**
  - Build `app/(public)/docs/page.tsx` and update `README.md` with every booklet §3.1 and §3.4 deliverable:
    - Project overview, Domain C (`SDG 17`), UN Target `17.17`, problem statement, verified 2024 flood source citations, working features, and known limitations.
    - System setup, pinned dependency versions, and clear build/run/test instructions for the exact commit.
    - All 4 pre-created demo account credentials (Admin, Coordinator Org A, Coordinator Org B, Volunteer Org A).
    - Explicit simulated/synthetic data labels.
    - Complete third-party library, API, map tile (© OpenStreetMap contributors), font, hosting, and generative AI tool disclosures separating what tools contributed from what the team built.
  - **Done when:** **F8-a** passes and every PRD §9 documentation & disclosure requirement is present in both `/docs` and `README.md`.
  - *Status:* Completed structured `README.md` and live `/docs` page (`app/(public)/docs/page.tsx`, `app/(public)/docs/loading.tsx`, `components/docs/DocsShell.tsx`, `components/docs/DemoCredentialsGrid.tsx`, `components/docs/CopyButton.tsx`) with English technical specifications, bilingual UI chrome (`EN` / `বাংলা`), copyable demo credentials/commands, pinned stack versions, synthetic data labels, and full third-party/AI disclosures.

- [ ] **T10.2 — Reset demo, record ≤ 3:00 demo video & publish**
  - Run `scripts/reset-demo.ts` so the live deployment starts from clean seeded state.
  - Record ≤ 3:00 video (including titles/credits) with English narration following Problem → Solution → Live walkthrough across roles (F1–F7 + F9 toggle) → Clearly labelled simulated impact → Adoption & business model.
  - Upload to YouTube or Google Drive with **Public** visibility.
  - **Done when:** video duration is ≤ 3:00 and plays in an incognito browser without login or access request.

- [ ] **T10.3 — Final verification, public repo & portal submission**
  - Verify live HTTPS app, `/docs`, all 4 demo logins, and demo video in a fresh incognito browser; run `scripts/reset-demo.ts` if test data was dirtied.
  - Switch the GitHub repository to **Public** and record the exact final commit ID.
  - Complete and submit the Team Leader entry (including all demo credentials and exact commit ID) on `https://csspark.ieeecsseu.org/` well before **31 Dec 2026, 6:00 PM (BST)**.
  - **Freeze repository:** make **zero commits** after 6:00 PM BST. Keep repo, live deployment, and video public until results are confirmed.
  - **Done when:** portal submission is confirmed before the deadline with all public links active and commit history frozen.

---

## Part 2: Later (only if time remains, in priority order)

- [x] **L1 — Delivery charts**
  - Add charts showing deliveries over time and breakdown by `item_category` on `/dashboard` or `/`.
  - **Done when:** charts render accurately from DB data on desktop and mobile with simulated-data label.
  - *Status:* Implemented Recharts `CoverageStatusDonutChart`, `DeliveryActivityChart`, and `DeliveriesByCategoryChart` in `components/dashboard/DashboardCharts.tsx` across `/admin` and `/dashboard`.

- [x] **L2 — CSV export of deliveries**
  - Add CSV download of filtered/own-organization deliveries (and Admin full export).
  - **Done when:** exported CSV opens cleanly with accurate headers and values matching DB records.
  - *Status:* Implemented UTF-8 BOM + formula-injection-safe CSV builder (`lib/domain/csv.ts`, `tests/unit/csv.test.ts`) with localized EN/BN Export CSV buttons on `/deliveries`, `/admin/deliveries`, and `/activity` (`/admin/activity`).

- [ ] **L3 — Date-range and item-category filters**
  - Extend coverage/delivery views with date-range and `item_category` filters.
  - **Done when:** filtering updates displayed deliveries and coverage counts accurately.

- [ ] **L4 — Area boundary polygons on map**
  - Replace/augment area markers with GeoJSON boundary polygons where available.
  - **Done when:** area polygons render with status colour-coding and working popups.
  - *Status:* Kept proportional halo circle markers instead of boundary polygons by design choice for clearer overlap readability.

- [x] **L5 — Admin edit audit log**
  - Record Admin edits/deletes (who changed what and when) and display in `/admin`.
  - **Done when:** every Admin update/delete writes an immutable audit entry visible in the Admin view.
  - *Status:* Implemented append-only `activity_logs` table with strict RLS, EN/BN narrator (`lib/domain/activity.ts` + `tests/unit/activity-narrator.test.ts`), organization-scoped member timeline at `/activity`, and organization-grouped Admin audit console at `/admin/activity`.

- [x] **L6 — Subtle UI animations**
  - Add Framer Motion (`motion`) transitions for cards, panels, or dialogs if beneficial without hurting performance.
  - **Done when:** transitions are smooth, respect reduced-motion preferences, and Lighthouse Performance remains ≥ 90.
  - *Status:* `FadeIn`, `StaggerContainer`, and `StaggerItem` implemented using `motion` with `useReducedMotion()` on `/`; Lighthouse Performance ≥ 90 check tracked under `T9.2`.
