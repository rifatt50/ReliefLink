# ARCHITECTURE — ReliefLink

> Companion to `docs/PRD.md` (v1.0). Feature IDs (F1–F9) and assumptions (A1–A9) refer to the PRD.
> Status: v1.0 · Last updated: 30 Dec 2026

---

## 1. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js** (App Router, TypeScript, React 19) | Pages, server rendering and server-side mutations (Server Actions) in one codebase; built-in Vercel support |
| Styling | **Tailwind CSS v4** | Required by HeroUI v3; utility-first, small CSS bundle |
| UI library | **HeroUI v3** (`@heroui/react`, `@heroui/styles`) | Consistent components; built on React Aria (keyboard and screen-reader accessibility); compound component API; no Provider needed |
| Database + Auth | **Supabase** (Postgres, Auth, Row Level Security) | Managed Postgres, email/password auth, access rules enforced in the database |
| Map | **Leaflet + react-leaflet** with **OpenStreetMap** tiles | Free, no API key, attribution only |
| Validation | **Zod** | One schema shared by forms (client) and Server Actions (server) |
| i18n | Custom dictionary (`en.json`, `bn.json`) + cookie | Only UI text needs translating (F9); no routing changes; no extra dependency |
| Bangla font | `next/font` + **Noto Sans Bengali** | Correct Bangla rendering, self-hosted by Next.js |
| Testing | **Vitest** (unit) + **Playwright** (E2E acceptance) | Covers PRD §7 acceptance tests |
| Quality | ESLint, Prettier, TypeScript `strict` | Code-quality scoring criterion |
| CI | GitHub Actions | Lint, typecheck, unit tests and build on every push |
| Hosting | **Vercel** (app) + **Supabase Cloud** (DB) | Free tiers, HTTPS by default, auto-deploy from GitHub |
| Animation | *None in MVP.* Later: Framer Motion (`motion`) if needed | Keeps the MVP light |

> Exact dependency versions are pinned in `package.json` at project creation and listed in README.md (booklet requirement).

---

## 2. System Overview

```mermaid
flowchart LR
    U["Browser (Judge / User)"] -->|HTTPS| V["Vercel: Next.js App"]
    V -->|"Server Components + Server Actions (user session)"| S["Supabase Postgres + RLS"]
    V -->|"Auth (email/password, cookies)"| A["Supabase Auth"]
    U -->|"Map tiles"| O["OpenStreetMap Tile Server"]
    V -.->|"Service role key (server only): user admin and seed"| S
```

**Principles**
1. **Server-first.** Pages are React Server Components that read data on the server. Client components are used only for interactive parts: the map, forms, dialogs and the language toggle.
2. **Mutations through Server Actions.** Each action: validate with Zod → check session and role → call Supabase → `revalidatePath`.
3. **Two security layers.** Role checks in Server Actions (fast feedback for the UI) **and** Row Level Security in Postgres (the actual enforcement). Even if someone calls the Supabase API directly with the public anon key, RLS blocks anything they aren't allowed to do.
4. **Domain logic in pure functions.** The coverage status and duplicate-conflict rules are pure TypeScript in `lib/domain/`, so they can be unit-tested without a database.

---

## 3. Project Structure

```
relieflink/
├─ app/
│  ├─ (public)/
│  │  ├─ page.tsx              # Public dashboard + read-only map (F7)
│  │  ├─ map/page.tsx          # Coverage map + list (F4)
│  │  └─ docs/page.tsx         # /docs (F8)
│  ├─ login/page.tsx           # Login (F1)
│  ├─ (app)/                   # Requires login
│  │  ├─ dashboard/page.tsx    # Role-based home
│  │  ├─ deliveries/           # List own org + new delivery form (F3, F5)
│  │  └─ exchange/             # Resource exchange board (F6)
│  ├─ (admin)/admin/           # Admin only (F2)
│  │  ├─ areas/  organizations/  users/  deliveries/  exchange/
│  ├─ layout.tsx               # Fonts, globals.css, header, language toggle
│  └─ globals.css              # @import "tailwindcss"; @import "@heroui/styles";
├─ components/
│  ├─ map/                     # CoverageMap (client, dynamic import, ssr:false), Legend
│  ├─ deliveries/              # DeliveryForm, ConflictDialog
│  ├─ exchange/                # PostCard, PostForm
│  └─ layout/                  # Header, Nav, LanguageToggle, StatusChip
├─ lib/
│  ├─ supabase/                # server.ts, client.ts, admin.ts (server-only)
│  ├─ domain/                  # coverage.ts, conflicts.ts (pure functions)
│  ├─ validation/              # Zod schemas
│  ├─ auth/                    # getSession, requireRole helpers
│  └─ i18n/                    # en.json, bn.json, getDictionary, t()
├─ actions/                    # Server Actions (deliveries, exchange, admin)
├─ supabase/
│  ├─ migrations/              # Schema, enums, views, RLS policies, RPC functions
│  └─ seed.sql                 # Synthetic orgs, areas, deliveries, posts
├─ scripts/
│  ├─ seed-users.ts            # Creates demo auth users + profiles (service role)
│  └─ reset-demo.ts            # Restores demo data to its seeded state
├─ tests/
│  ├─ unit/                    # Vitest
│  └─ e2e/                     # Playwright (PRD §7)
├─ middleware.ts (or proxy.ts) # Refresh Supabase session; protect /app and /admin routes
├─ .env.example                # Variable names only, no values
└─ README.md
```

> Note: the `docs/` folder at the repo root holds the PRD and this file. The live `/docs` page is the `app/(public)/docs` route. They are separate.

---

## 4. Data Model

```mermaid
erDiagram
    organizations ||--o{ profiles : "has members"
    organizations ||--o{ deliveries : "logs"
    organizations ||--o{ exchange_posts : "posts"
    areas ||--o{ deliveries : "receives"
    areas ||--o{ exchange_posts : "located in"
    profiles ||--o{ deliveries : "created_by"

    organizations {
        uuid id PK
        text name
        text type
        timestamptz created_at
    }
    profiles {
        uuid id PK "= auth.users.id"
        text full_name
        user_role role "admin | coordinator | volunteer"
        uuid org_id FK "null for admin"
    }
    areas {
        uuid id PK
        text name
        text upazila
        text district
        float lat
        float lng
        int affected_households "≥ 0"
    }
    deliveries {
        uuid id PK
        uuid area_id FK
        uuid org_id FK
        uuid created_by FK
        item_category item_category
        int quantity "> 0"
        int households_reached "≥ 0"
        date delivery_date
        delivery_status status "planned | delivered"
        timestamptz created_at
    }
    exchange_posts {
        uuid id PK
        post_type type "offer | request"
        uuid org_id FK
        uuid area_id FK "nullable"
        item_category item_category
        int quantity "> 0"
        post_status status "open | claimed | fulfilled"
        uuid claimed_by_org_id FK "nullable"
        timestamptz created_at
    }
    app_settings {
        int id PK "single row"
        int coverage_window_days "default 7"
        int covered_threshold_pct "default 70"
    }
```

- **Enum `item_category`:** food, water, medicine, hygiene, shelter, clothing, other.
- **View `area_coverage`** (`security_invoker = true`): for each area, `households_reached` = sum of *delivered* households within the window, plus `planned_count`. The status (Uncovered / Partial / Covered) is computed by `lib/domain/coverage.ts` using `app_settings`, so the rule lives in one tested place (A4).
- **Indexes:** `deliveries(area_id, delivery_date)`, `deliveries(org_id)`, `deliveries(status)`, `exchange_posts(status)`.
- **Constraints:** `CHECK` constraints mirror the Zod rules (quantity > 0, households ≥ 0, lat/lng ranges).

---

## 5. Authentication & Authorization

### 5.1 Auth
- Supabase email/password, with sessions in HTTP-only cookies via `@supabase/ssr`.
- **Public signup is disabled** in Supabase Auth settings. Demo users are created by `scripts/seed-users.ts` already email-confirmed, so judges log in immediately (booklet rule).
- `middleware.ts` refreshes the session and redirects: not logged in → `/login`; non-admin on `/admin/*` → `/dashboard`.

### 5.2 Role helpers (Postgres)
`auth_role()` and `auth_org()` are `SECURITY DEFINER` SQL functions that read the caller's `profiles` row. All RLS policies use them, which avoids recursive policy lookups.

### 5.3 Permission matrix (enforced by RLS)

| Table / action | Public (anon) | Volunteer | Coordinator | Admin |
|---|---|---|---|---|
| areas, organizations, area_coverage: read | ✅ | ✅ | ✅ | ✅ |
| deliveries: read | ✅ (no personal data exists) | ✅ | ✅ | ✅ |
| deliveries: insert | ❌ | own org only | own org only | ✅ |
| exchange_posts: read | ❌ | ✅ | ✅ | ✅ |
| exchange_posts: insert | ❌ | ❌ | own org only | ✅ |
| **any UPDATE / DELETE** | ❌ | ❌ | ❌ | ✅ only |
| profiles: read | ❌ | own row | own row | ✅ |
| app_settings: read / update | read | read | read | read + update |

### 5.4 Status changes without "edit" rights (PRD A6)
Non-admins have **no UPDATE policy**. Workflow status changes go through narrow `SECURITY DEFINER` Postgres functions (RPC). Each one checks the caller's role and org and changes **only the status columns**:

| RPC | Who | Rule |
|---|---|---|
| `mark_delivered(delivery_id)` | Volunteer / Coordinator | Delivery belongs to caller's org and status = planned |
| `claim_post(post_id)` | Coordinator | Post is open and belongs to a *different* org |
| `fulfill_post(post_id)` | Coordinator | Post belongs to caller's org and status = claimed |

---

## 6. Key Flows

### 6.1 Log delivery with duplicate warning (F3 + F5)

```mermaid
sequenceDiagram
    participant U as Coordinator/Volunteer
    participant F as DeliveryForm (client)
    participant SA as Server Action
    participant DB as Supabase

    U->>F: Fill form (area, item, qty, households, date, status)
    F->>SA: checkConflicts(areaId)
    SA->>DB: area_coverage + planned deliveries of other orgs
    SA-->>F: conflicts[] (from lib/domain/conflicts.ts)
    alt conflicts found
        F->>U: ConflictDialog (HeroUI AlertDialog) lists other orgs' entries
        U->>F: Cancel or "Continue anyway"
    end
    F->>SA: createDelivery(data)
    SA->>SA: Zod validate + requireRole
    SA->>DB: INSERT (RLS checks org)
    SA-->>F: success → Toast + revalidate /map, /dashboard
```

**Conflict rule** (`lib/domain/conflicts.ts`): there's a conflict if the target area's status is *Covered*, **or** another org has a *Planned* delivery for that area within the coverage window.

### 6.2 Coverage map (F4 / F7)
Server Component loads `area_coverage` + `app_settings` → computes statuses → passes plain data to `CoverageMap`. The map is loaded with `next/dynamic({ ssr: false })` because Leaflet needs `window`.
- Markers are coloured by status (red / amber / green) **and** listed in a legend with text labels, so colour isn't the only signal (accessibility).
- The list view uses the same data with status and district filters. On mobile, map and list switch with HeroUI `Tabs`.

### 6.3 Language toggle (F9)
`LanguageToggle` sets a `lang` cookie (`en` | `bn`) → `router.refresh()` → the server layout reads the cookie and loads the matching dictionary → `t(key)` is used in all components. `<html lang>` updates too. A unit test checks that `bn.json` has every key in `en.json`.

---

## 7. UI Component Mapping (HeroUI v3)

| Need | HeroUI component |
|---|---|
| Forms | `Form`, `TextField`, `NumberField`, `Select`, `DatePicker`, `FieldError` |
| Duplicate warning | `AlertDialog` |
| Feedback | `Toast`, `Alert`, `Spinner`, `Skeleton` |
| Status badges | `Chip` (colour + text) |
| Lists / admin tables | `Table`, `Pagination`, `SearchField` |
| Dashboard stats | `Card`, `Meter` (coverage %) |
| Navigation | `Tabs`, `Drawer` (mobile menu), `Dropdown` (user menu), `Link` |
| Exchange board | `Card`, `Chip`, `Button` |

Theme: HeroUI default theme with a small set of CSS variable overrides for brand colours. Status colours come from one shared constant, used by the map, chips and legend.

---

## 8. Security

| Area | Measure |
|---|---|
| Secrets | `.env.local` is git-ignored; `.env.example` has names only; all values live in Vercel env settings |
| Service role key | Used only in `lib/supabase/admin.ts` (marked `server-only`) for Admin user management, and in seed scripts. Never sent to the browser |
| Anon key | Public by design; it's safe because RLS is enabled on **every** table |
| Input | Zod on the server for every action, plus DB `CHECK` constraints |
| Authorization | Server-side `requireRole()` + RLS + narrow RPCs (§5) |
| Passwords | Hashed by Supabase Auth |
| Headers | `next.config` sets CSP (allowing OSM tiles + Supabase), `X-Frame-Options`, `Referrer-Policy`, `X-Content-Type-Options` |
| Dependencies | `npm audit` checked before submission; minimal dependencies |
| Data | Synthetic only; no personal data fields exist in the schema |

---

## 9. Performance

- Supabase project in **Singapore (ap-southeast-1)**; Vercel function region **`sin1`**, close to Bangladesh users and to each other.
- Server Components send little JavaScript; Leaflet loads only on map pages.
- Admin and delivery tables are paginated; DB indexes are listed in §4.
- Fonts are self-hosted with `next/font`; no layout shift.
- Target: Lighthouse ≥ 90 for Performance and Accessibility on the public dashboard.

---

## 10. Testing Strategy

| Layer | Tool | What |
|---|---|---|
| Unit | Vitest | `coverage.ts` (status boundaries 0 / 69 / 70%), `conflicts.ts`, Zod schemas, i18n key parity |
| E2E | Playwright | PRD §7 acceptance tests F1-a … F9-a, run against `BASE_URL` (local or deployed) using demo accounts |
| Security checks | Playwright / script | Non-admin edit or delete returns 403; anon cannot insert (RLS) |
| CI | GitHub Actions | `lint` → `typecheck` → `test:unit` → `build` on every push |

Test data comes from `supabase/seed.sql` + `scripts/seed-users.ts`. `scripts/reset-demo.ts` restores the seeded state before running tests.

---

## 11. Environments & Deployment

| Variable | Scope |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (RLS protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** (Vercel env + local `.env.local`) |

**Setup order:** create the Supabase project → run migrations → run `seed.sql` → run `seed-users.ts` → disable public signup → connect the GitHub repo to Vercel → add env vars → deploy → run E2E against the live URL.

**Demo-data risk:** demo credentials are public, so anyone, judges included, can change data. Mitigation: `reset-demo.ts` restores the seeded state. Run it after the final deploy and keep it ready.

---

## 12. Third-Party Disclosure (for `/docs` and README)

Next.js, React, Tailwind CSS, HeroUI, Supabase (Postgres, Auth), Leaflet, react-leaflet, OpenStreetMap tiles (© OpenStreetMap contributors), Zod, Vitest, Playwright, Noto Sans Bengali (Google Fonts), Vercel. AI coding assistants used are listed separately, with what they contributed versus what the team built (booklet §3.4).

---

## 13. Build Order (24-hour round)

| # | Block | Output |
|---|---|---|
| 1 | Scaffold | Next.js + Tailwind v4 + HeroUI + Supabase clients, ESLint, CI, first Vercel deploy |
| 2 | Database | Migrations, RLS, RPCs, seed data, demo users |
| 3 | Auth | Login, middleware, role helpers (F1) |
| 4 | Core | Delivery form + conflict dialog (F3, F5) |
| 5 | Map | Coverage map + list (F4), public dashboard (F7) |
| 6 | Admin | CRUD pages (F2) |
| 7 | Exchange | Board + claim/fulfil (F6) |
| 8 | i18n | Bangla toggle (F9), dropped first if time runs short |
| 9 | Quality | Unit + E2E tests, security headers, Lighthouse fixes |
| 10 | Ship | `/docs` (F8), README, reset demo, video, make repo public, submit **well before 6:00 PM** |

Commit after every working step. Small, progressive commits are required by the booklet.
