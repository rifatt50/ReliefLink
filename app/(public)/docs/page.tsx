import type { Metadata } from "next";
import NextLink from "next/link";
import { buttonVariants } from "@heroui/styles";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Compass,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  KeyRound,
  Layers,
  Lock,
  LogIn,
  MapPin,
  Repeat,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Truck,
} from "lucide-react";
import { CopyButton } from "@/components/docs/CopyButton";
import { DemoCredentialsGrid } from "@/components/docs/DemoCredentialsGrid";
import {
  DocsShell,
  type DocsSectionNavItem,
} from "@/components/docs/DocsShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { getSessionContext } from "@/lib/auth/session";
import {
  DEMO_ACCOUNTS,
  SEED_AREAS,
  SEED_EXCHANGE_POSTS,
  SEED_ORGANIZATIONS,
} from "@/lib/demo-seed";
import { getServerI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Documentation & Judge Guide — ReliefLink",
  description:
    "Architecture, SDG 17 alignment, setup steps, pre-created demo credentials, and full third-party disclosures for ReliefLink.",
};

const DOCS_SECTIONS: DocsSectionNavItem[] = [
  { id: "overview", key: "navOverview", icon: "compass" },
  { id: "credentials", key: "navCredentials", icon: "key" },
  { id: "features", key: "navFeatures", icon: "sparkles" },
  { id: "architecture", key: "navArchitecture", icon: "shield" },
  { id: "setup", key: "navSetup", icon: "terminal" },
  { id: "synthetic-data", key: "navSyntheticData", icon: "database" },
  { id: "disclosures", key: "navDisclosures", icon: "layers" },
  { id: "limitations", key: "navLimitations", icon: "alert" },
];

const LIVE_DEPLOYMENT_LINKS = [
  {
    label: "Live Platform",
    url: "https://relieflink-bd.vercel.app",
  },
  {
    label: "Demo Sign In",
    url: "https://relieflink-bd.vercel.app/login",
  },
  {
    label: "Public Coverage Map",
    url: "https://relieflink-bd.vercel.app/map",
  },
  {
    label: "Live Documentation",
    url: "https://relieflink-bd.vercel.app/docs",
  },
] as const;

const CONTEXT_SOURCES = [
  {
    name: "UN OCHA / ReliefWeb",
    focus: "Bangladesh Floods Situation Reports (August–September 2024)",
    href: "https://reliefweb.int/disaster/fl-2024-000147-bgd",
  },
  {
    name: "Bangladesh Red Crescent Society (BDRCS)",
    focus:
      "Eastern Flood Operation Reports — Feni & Noakhali response field notes",
    href: "https://bdrcs.org",
  },
  {
    name: "Centre for Policy Dialogue (CPD)",
    focus: "Post-flood relief coordination & local governance policy reviews",
    href: "https://cpd.org.bd",
  },
  {
    name: "ODI Humanitarian Practice Network",
    focus:
      "Inter-agency aid deduplication and last-mile access coordination research",
    href: "https://odihpn.org",
  },
] as const;

const DEMO_WALKTHROUGH_STEPS = [
  {
    step: "01",
    title: "Inspect the Public Coverage Map (/map)",
    detail:
      "Without logging in, inspect 16 unions across Feni and Noakhali. Compare red Uncovered areas (e.g., Box Mahmud Interior) against green Covered areas (e.g., Chhagalnaiya Highway) and use Locate on map or Dispatch shortcuts.",
  },
  {
    step: "02",
    title: "Trigger the Duplicate-Aid Safeguard (/deliveries)",
    detail:
      "Sign in as Org A Coordinator (coord.a@relieflink.demo) and select an area already planned or recently supplied by partner Org B (e.g., Fulgazi Bazar or Musapur Char). ReliefLink surfaces an automated Overlap Advisory with uncovered district alternatives.",
  },
  {
    step: "03",
    title: "Dispatch & Track Union Coverage Updates",
    detail:
      "Redirect or confirm a relief delivery, optionally mark a planned delivery as delivered via the atomic mark_delivered RPC, and check /map to watch coverage percentages and delivering organizations update live.",
  },
  {
    step: "04",
    title: "Coordinate Surplus & Needs on Exchange Board (/exchange)",
    detail:
      "Browse Offers and Requests across partner NGOs, filter by item category or status, and atomically claim an open post via the claim_post RPC—preventing duplicate claims cleanly.",
  },
  {
    step: "05",
    title: "Verify Governance & Audit Trail (/admin & /admin/activity)",
    detail:
      "Sign in as Platform Admin (admin@relieflink.demo) to inspect district Recharts analytics, manage areas with OpenStreetMap place search geocoding, tune duplicate window rules, export UTF-8 BOM CSV situation reports, and inspect org-grouped audit narration.",
  },
] as const;

const CORE_TABLES = [
  {
    name: "organizations",
    purpose: "Registered NGOs, volunteer networks, and student aid groups.",
    access: "Public read (non-PII); Admin create/update/delete.",
  },
  {
    name: "profiles",
    purpose:
      "User roles (admin, coordinator, volunteer), full name, email, and organization link.",
    access: "Authenticated self/org read; Admin manages accounts.",
  },
  {
    name: "areas",
    purpose:
      "Target union/ward geographies with coordinates and estimated affected households.",
    access: "Public read; Admin creates/updates/deletes.",
  },
  {
    name: "deliveries",
    purpose:
      "Planned and delivered aid convoys by item category, quantity, households reached, and date.",
    access:
      "Public read (map coverage); Coordinator/Volunteer logs; Admin/owning org manages.",
  },
  {
    name: "exchange_posts",
    purpose:
      "Surplus supply offers and urgent item requests with atomic claim/fulfill state.",
    access: "Authenticated NGO read; Coordinator posts & claims via RPCs.",
  },
  {
    name: "app_settings",
    purpose:
      "Configurable duplicate detection window (days) and covered threshold (%).",
    access: "Public read; Admin updates thresholds.",
  },
  {
    name: "activity_logs",
    purpose:
      "Structured audit events with bilingual English & Bengali narration templates.",
    access:
      "Scoped by caller organization for Coordinator/Volunteer; global org-grouped for Admin.",
  },
] as const;

const PINNED_PACKAGES = [
  { name: "next", version: "^16.5.3", role: "App Router framework & server routes" },
  { name: "react / react-dom", version: "^19.3.1", role: "UI runtime & Server Components" },
  { name: "@heroui/react", version: "^3.2.9", role: "Accessible UI component library (v3)" },
  { name: "@heroui/styles", version: "^3.2.9", role: "Design tokens & variant primitives" },
  { name: "tailwindcss", version: "^4.3.5", role: "Utility CSS compiler (v4)" },
  { name: "@supabase/ssr", version: "^0.12.7", role: "Cookie-based SSR auth & proxy session refresh" },
  { name: "@supabase/supabase-js", version: "^2.121.0", role: "Postgres query, RLS & RPC client" },
  { name: "leaflet / react-leaflet", version: "^1.9.4 / ^5.0.0", role: "Interactive flood coverage map" },
  { name: "recharts", version: "^3.11.3", role: "Admin & coordinator district coverage charts" },
  { name: "motion", version: "^15.0.4", role: "Lightweight entrance & scroll transitions" },
  { name: "lucide-react", version: "^1.97.0", role: "Consistent UI iconography" },
  { name: "zod", version: "^4.6.7", role: "Strict schema validation on APIs & forms" },
  { name: "typescript", version: "^6.0.3", role: "End-to-end strict type safety" },
  { name: "vitest / tsx", version: "^5.1.2 / ^4.23.18", role: "Unit testing & TypeScript seed runner" },
] as const;

const SETUP_COMMANDS = `npm install
cp .env.example .env.local
# Populate .env.local with your Supabase URL, Anon Key & Service Role Key
# Execute supabase/setup_all.sql (or migrations + seed.sql) in Supabase SQL Editor
npm run seed:users
npm run reset:demo
npm run dev`;

const VERIFY_COMMANDS = `npm run test:unit && npx tsc --noEmit --incremental false && npm run lint && npm run build`;

export default async function DocsPage() {
  const [{ t }, session] = await Promise.all([
    getServerI18n(),
    getSessionContext(),
  ]);

  const dashboardHref = session
    ? session.role === "admin"
      ? "/admin"
      : "/dashboard"
    : null;

  const portalLabel =
    dashboardHref === "/admin" ? t.nav.adminDashboard : t.nav.dashboard;

  return (
    <div className="flex min-w-0 w-full flex-col gap-6 sm:gap-8">
      <PageHeader
        title={t.docsPage.title}
        description={t.docsPage.subtitle}
        meta={
          <>
            <span>SEU CS Spark &apos;26</span>
            <span aria-hidden="true">·</span>
            <span>Domain C: SDG 17 (Target 17.17)</span>
            <span aria-hidden="true">·</span>
            <span>Next.js 16 + Supabase + HeroUI v3</span>
          </>
        }
        actions={
          <>
            <NextLink
              href={dashboardHref ?? "/login"}
              className={buttonVariants({ size: "sm", variant: "primary" })}
            >
              <LogIn aria-hidden="true" className="size-4" />
              <span>
                {dashboardHref ? portalLabel : t.docsPage.openSignInBtn}
              </span>
            </NextLink>
            <NextLink
              href="/map"
              className={buttonVariants({ size: "sm", variant: "secondary" })}
            >
              <MapPin aria-hidden="true" className="size-4" />
              <span>{t.docsPage.openMapBtn}</span>
            </NextLink>
          </>
        }
      />

      <DocsShell sections={DOCS_SECTIONS} dashboardHref={dashboardHref}>
        {/* 1. Overview & SDG 17 */}
        <section
          id="overview"
          className="scroll-mt-32 min-w-0 w-full overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:scroll-mt-24"
        >
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Compass aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                Domain C · SDG 17.17
              </span>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Overview, Problem Statement &amp; SDG Alignment
              </h2>
            </div>
          </div>

          <div className="mt-5 flex min-w-0 flex-col gap-6">
            {/* Live Deployment Links */}
            <div className="min-w-0 w-full overflow-hidden rounded-xl border border-accent/25 bg-accent/[0.04] p-3.5 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-accent">
                <Globe aria-hidden="true" className="size-4 shrink-0" />
                <span>Live Deployment (Vercel)</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {LIVE_DEPLOYMENT_LINKS.map((item) => (
                  <div
                    key={item.url}
                    className="flex min-w-0 w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2.5 sm:px-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-muted">
                        {item.label}
                      </p>
                      <a
                        href={item.url}
                        rel="noreferrer"
                        target="_blank"
                        className="mt-0.5 flex min-w-0 items-center gap-1 font-mono text-xs font-medium text-accent hover:underline sm:text-[13px]"
                      >
                        <span className="min-w-0 truncate">{item.url}</span>
                        <ExternalLink
                          aria-hidden="true"
                          className="size-3.5 shrink-0"
                        />
                      </a>
                    </div>
                    <CopyButton
                      ariaLabel={`Copy ${item.label} URL`}
                      value={item.url}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4">
                <h3 className="font-display text-base font-bold text-foreground">
                  The Coordination Gap
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted sm:text-[15px]">
                  During the August 2024 Feni and Noakhali floods, NGOs, youth
                  volunteer groups, student clubs, and local government teams
                  deployed simultaneously without shared live visibility. Easily
                  accessible highway unions received duplicate relief drops while
                  isolated rural and char unions remained uncovered.
                </p>
              </div>

              <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4">
                <h3 className="font-display text-base font-bold text-foreground">
                  UN SDG Target 17.17 Alignment
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted sm:text-[15px]">
                  ReliefLink operationalizes{" "}
                  <strong className="font-semibold text-foreground">
                    Target 17.17
                  </strong>{" "}
                  (&ldquo;encourage and promote effective public, public-private
                  and civil society partnerships&rdquo;) by giving civil society
                  organizations, student teams, and district coordinators a
                  shared real-time coverage ledger before convoys depart.
                </p>
              </div>
            </div>

            <div className="min-w-0 w-full">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                Humanitarian Context References
              </h3>
              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CONTEXT_SOURCES.map((source) => (
                  <a
                    key={source.name}
                    href={source.href}
                    rel="noreferrer"
                    target="_blank"
                    className="group flex min-w-0 w-full items-start justify-between gap-2.5 rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-accent/45 hover:bg-surface-secondary/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground group-hover:text-accent">
                        {source.name}
                      </p>
                      <p className="mt-1 text-sm leading-snug text-muted">
                        {source.focus}
                      </p>
                    </div>
                    <ExternalLink
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-muted group-hover:text-accent"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Pre-Created Demo Credentials */}
        <section
          id="credentials"
          className="scroll-mt-32 min-w-0 w-full overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:scroll-mt-24"
        >
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <KeyRound aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                Judge Access · 4 Roles
              </span>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Pre-Created Demo Account Credentials
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
                Use these synthetic demo credentials to evaluate role-based
                workflows across Admin Governance, Organization Coordinators,
                and Field Volunteers.
              </p>
            </div>
          </div>

          <div className="mt-5 min-w-0 w-full">
            <DemoCredentialsGrid />
          </div>
        </section>

        {/* 3. Working Features & Demo Flow */}
        <section
          id="features"
          className="scroll-mt-32 min-w-0 w-full overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:scroll-mt-24"
        >
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Sparkles aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                MVP + Audit + Exports
              </span>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Working Features &amp; 2-Minute Judge Walkthrough
              </h2>
            </div>
          </div>

          <div className="mt-5 flex min-w-0 flex-col gap-6">
            {/* Numbered Demo Walkthrough */}
            <div className="flex min-w-0 flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                Recommended 2-Minute Walkthrough
              </h3>
              <ol className="flex min-w-0 flex-col gap-3">
                {DEMO_WALKTHROUGH_STEPS.map((item) => (
                  <li
                    key={item.step}
                    className="flex min-w-0 gap-3 rounded-xl border border-border bg-surface-secondary/40 p-3.5 sm:gap-3.5 sm:p-4"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-xs font-bold text-accent-foreground">
                      {item.step}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-bold text-foreground">
                        {item.title}
                      </p>
                      <p className="mt-1 break-words text-sm leading-relaxed text-muted sm:text-[15px]">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Feature Capabilities Grid */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="flex min-w-0 w-full gap-3 rounded-xl border border-border p-4">
                <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold text-foreground">
                    Live Coverage Map &amp; Deep Links
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Color-coded Uncovered / Partial / Covered markers across{" "}
                    {SEED_AREAS.length} unions with hover zoom, district
                    filters, mobile map/list tabs, and direct dispatch shortcuts.
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 w-full gap-3 rounded-xl border border-border p-4">
                <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold text-foreground">
                    Non-Blocking Duplicate-Aid Safeguard
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Checks planned &amp; recent deliveries before dispatch, shows
                    who is already serving the area, and suggests uncovered
                    alternatives in the same district.
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 w-full gap-3 rounded-xl border border-border p-4">
                <Repeat aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold text-foreground">
                    Atomic Exchange Board
                  </p>
                  <p className="mt-1 break-words text-sm leading-relaxed text-muted">
                    Surplus Offers and shortage Requests coordinated between
                    organizations using atomic Postgres{" "}
                    <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                      claim_post
                    </code>{" "}
                    and{" "}
                    <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                      fulfill_post
                    </code>{" "}
                    RPCs.
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 w-full gap-3 rounded-xl border border-border p-4">
                <Activity aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold text-foreground">
                    Organization Activity Audit Log
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Narrated audit timeline scoped to caller org for teams and
                    grouped by organization for District Admins.
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 w-full gap-3 rounded-xl border border-border p-4">
                <FileSpreadsheet aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold text-foreground">
                    UTF-8 BOM CSV Situation Reports
                  </p>
                  <p className="mt-1 break-words text-sm leading-relaxed text-muted">
                    One-click CSV export from delivery logs and audit timelines
                    with Bangladesh{" "}
                    <code className="font-mono text-xs sm:text-[13px]">DD/MM/YYYY</code>{" "}
                    date formatting and Bengali-safe Excel encoding.
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 w-full gap-3 rounded-xl border border-border p-4">
                <Globe aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold text-foreground">
                    Full Bilingual Mode (EN / বাংলা)
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    Cookie-backed SSR &amp; client toggle using SolaimanLipi,
                    Bengali digits (<span lang="bn">০-৯</span>), and unit-tested
                    key parity across pages.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. System Architecture, Schema & Security */}
        <section
          id="architecture"
          className="scroll-mt-32 min-w-0 w-full overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:scroll-mt-24"
        >
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                Postgres RLS · RPCs · Next.js 16
              </span>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                System Architecture, Database &amp; Security Controls
              </h2>
            </div>
          </div>

          <div className="mt-5 flex min-w-0 flex-col gap-6">
            {/* Architecture Highlights */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Server aria-hidden="true" className="size-4 shrink-0 text-accent" />
                  <span>App Router + Proxy</span>
                </div>
                <p className="mt-1.5 break-words text-sm leading-relaxed text-muted">
                  Next.js 16{" "}
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    proxy.ts
                  </code>{" "}
                  refreshes Supabase SSR auth cookies and enforces role guards
                  across{" "}
                  <code className="font-mono text-xs sm:text-[13px]">(public)</code>,{" "}
                  <code className="font-mono text-xs sm:text-[13px]">(app)</code>, and{" "}
                  <code className="font-mono text-xs sm:text-[13px]">(admin)</code> route
                  groups.
                </p>
              </div>

              <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Truck aria-hidden="true" className="size-4 shrink-0 text-accent" />
                  <span>API Routes + Zod</span>
                </div>
                <p className="mt-1.5 break-words text-sm leading-relaxed text-muted">
                  Validated JSON APIs handle dispatches (
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    /api/deliveries
                  </code>
                  ), conflict advisories (
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    /api/deliveries/conflicts
                  </code>
                  ), status transitions, and Nominatim place search (
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    /api/geocode
                  </code>
                  ).
                </p>
              </div>

              <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Lock aria-hidden="true" className="size-4 shrink-0 text-accent" />
                  <span>RLS + Atomic RPCs</span>
                </div>
                <p className="mt-1.5 break-words text-sm leading-relaxed text-muted">
                  Row Level Security on all 7 tables,{" "}
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    area_coverage
                  </code>{" "}
                  view (
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    security_invoker = true
                  </code>
                  ), and 3{" "}
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    SECURITY DEFINER
                  </code>{" "}
                  RPCs (
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    mark_delivered
                  </code>
                  ,{" "}
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    claim_post
                  </code>
                  ,{" "}
                  <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                    fulfill_post
                  </code>
                  ).
                </p>
              </div>
            </div>

            {/* 7-Table Schema Table */}
            <div className="min-w-0 w-full">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                Database Tables &amp; Access Policy Summary
              </h3>
              <div className="mt-2.5 w-full max-w-full overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead className="border-b border-border bg-surface-secondary/75 text-xs font-semibold uppercase tracking-wider text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3">
                        Table
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Purpose
                      </th>
                      <th scope="col" className="px-4 py-3">
                        RLS Policy Boundary
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-separator/75">
                    {CORE_TABLES.map((table) => (
                      <tr key={table.name} className="bg-surface">
                        <td className="px-4 py-3 font-mono font-semibold text-foreground">
                          {table.name}
                        </td>
                        <td className="px-4 py-3 leading-relaxed text-muted">
                          {table.purpose}
                        </td>
                        <td className="px-4 py-3 leading-relaxed text-muted">
                          {table.access}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Security Headers */}
            <div className="min-w-0 w-full break-words rounded-xl border border-border bg-surface-secondary/45 p-4 text-sm leading-relaxed text-muted">
              <strong className="font-semibold text-foreground">
                HTTP &amp; Secret Isolation:
              </strong>{" "}
              <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                SUPABASE_SERVICE_ROLE_KEY
              </code>{" "}
              is strictly server-only (used exclusively inside Admin provisioning
              server actions and{" "}
              <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                npm run seed:users
              </code>
              ).{" "}
              <code className="font-mono text-xs sm:text-[13px]">next.config.ts</code>{" "}
              sets{" "}
              <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                X-Frame-Options: DENY
              </code>
              ,{" "}
              <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                X-Content-Type-Options: nosniff
              </code>
              , and{" "}
              <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                Referrer-Policy: strict-origin-when-cross-origin
              </code>
              .
            </div>
          </div>
        </section>

        {/* 5. Setup & Pinned Stack */}
        <section
          id="setup"
          className="scroll-mt-32 min-w-0 w-full overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:scroll-mt-24"
        >
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Terminal aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                Reproducible Build &amp; Environment
              </span>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Setup Instructions &amp; Pinned Dependency Versions
              </h2>
            </div>
          </div>

          <div className="mt-5 flex min-w-0 flex-col gap-6">
            {/* Environment Variables */}
            <div className="min-w-0 w-full">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                Environment Variables (.env.example)
              </h3>
              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-3.5">
                  <code className="block break-all font-mono text-xs font-semibold text-foreground sm:text-[13px]">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Supabase project HTTPS URL (safe for browser client).
                  </p>
                </div>
                <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-3.5">
                  <code className="block break-all font-mono text-xs font-semibold text-foreground sm:text-[13px]">
                    NEXT_PUBLIC_SUPABASE_ANON_KEY
                  </code>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Supabase public anon/publishable key enforcing RLS.
                  </p>
                </div>
                <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-3.5">
                  <code className="block break-all font-mono text-xs font-semibold text-foreground sm:text-[13px]">
                    SUPABASE_SERVICE_ROLE_KEY
                  </code>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Server-only admin key for seeding &amp; account creation.
                  </p>
                </div>
              </div>
            </div>

            {/* Quickstart Commands */}
            <div className="flex min-w-0 flex-col gap-3.5">
              <div className="min-w-0 w-full overflow-hidden rounded-xl border border-border bg-surface-secondary/60 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
                  <span className="text-sm font-semibold text-foreground">
                    Local Install, Seed &amp; Development Server
                  </span>
                  <CopyButton
                    ariaLabel="Copy local setup commands"
                    value={SETUP_COMMANDS}
                  />
                </div>
                <pre className="w-full max-w-full overflow-x-auto rounded-lg bg-surface p-3 font-mono text-xs leading-relaxed text-foreground sm:p-3.5 sm:text-sm">
                  {SETUP_COMMANDS}
                </pre>
              </div>

              <div className="min-w-0 w-full overflow-hidden rounded-xl border border-border bg-surface-secondary/60 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
                  <span className="text-sm font-semibold text-foreground">
                    Verification Pipeline (Unit Tests, TypeScript, ESLint, Production Build)
                  </span>
                  <CopyButton
                    ariaLabel="Copy verification command"
                    value={VERIFY_COMMANDS}
                  />
                </div>
                <pre className="w-full max-w-full overflow-x-auto rounded-lg bg-surface p-3 font-mono text-xs leading-relaxed text-foreground sm:p-3.5 sm:text-sm">
                  {VERIFY_COMMANDS}
                </pre>
              </div>

              <p className="break-words text-sm leading-relaxed text-muted">
                Database schema can be initialized via the single consolidated
                script{" "}
                <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                  supabase/setup_all.sql
                </code>{" "}
                or in sequence from{" "}
                <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                  supabase/migrations/
                </code>{" "}
                (
                <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                  20261230000001_schema.sql
                </code>
                ,{" "}
                <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                  20261230000002_rls_and_rpcs.sql
                </code>
                ,{" "}
                <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                  20261231000001_activity_logs.sql
                </code>
                ) followed by{" "}
                <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                  supabase/seed.sql
                </code>
                .
              </p>
            </div>

            {/* Pinned Dependencies Table */}
            <div className="min-w-0 w-full">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                Pinned Dependencies (package.json)
              </h3>
              <div className="mt-2.5 w-full max-w-full overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                  <thead className="border-b border-border bg-surface-secondary/75 text-xs font-semibold uppercase tracking-wider text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3">
                        Package
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Pinned Range
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Role in ReliefLink
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-separator/75">
                    {PINNED_PACKAGES.map((pkg) => (
                      <tr key={pkg.name} className="bg-surface">
                        <td className="px-4 py-3 font-mono font-semibold text-foreground">
                          {pkg.name}
                        </td>
                        <td className="px-4 py-3 font-mono text-accent">
                          {pkg.version}
                        </td>
                        <td className="px-4 py-3 text-muted">{pkg.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Simulated & Synthetic Data Notice */}
        <section
          id="synthetic-data"
          className="scroll-mt-32 min-w-0 w-full overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:scroll-mt-24"
        >
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning/15 text-warning">
              <Database aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-warning">
                Hackathon Simulation Label
              </span>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Simulated &amp; Synthetic Data Notice
              </h2>
            </div>
          </div>

          <div className="mt-5 flex min-w-0 flex-col gap-4">
            <div className="flex min-w-0 gap-3 rounded-2xl border border-warning/35 bg-warning/[0.07] p-4 sm:p-5">
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-warning"
              />
              <div className="min-w-0 flex-1 text-sm leading-relaxed text-foreground sm:text-[15px]">
                <strong>Explicit Demonstration Notice:</strong> All preloaded
                organizations, demo account names, emails, area household counts,
                deliveries, exchange posts, and audit events are{" "}
                <strong>synthetic demonstration records</strong> modeled around
                Feni and Noakhali flood geography for hackathon evaluation. No
                real beneficiary personal data, phone numbers, NIDs, or live
                emergency telemetry are collected or stored.
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="min-w-0 rounded-xl border border-border bg-surface-secondary/45 p-3.5">
                <p className="font-display text-2xl font-extrabold text-foreground tabular-nums">
                  {SEED_ORGANIZATIONS.length}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  Seeded Synthetic Orgs
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-border bg-surface-secondary/45 p-3.5">
                <p className="font-display text-2xl font-extrabold text-foreground tabular-nums">
                  {DEMO_ACCOUNTS.length}
                </p>
                <p className="mt-0.5 text-sm text-muted">Demo Accounts</p>
              </div>
              <div className="min-w-0 rounded-xl border border-border bg-surface-secondary/45 p-3.5">
                <p className="font-display text-2xl font-extrabold text-foreground tabular-nums">
                  {SEED_AREAS.length}
                </p>
                <p className="mt-0.5 text-sm text-muted">Target Flood Unions</p>
              </div>
              <div className="min-w-0 rounded-xl border border-border bg-surface-secondary/45 p-3.5">
                <p className="font-display text-2xl font-extrabold text-foreground tabular-nums">
                  {SEED_EXCHANGE_POSTS.length}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  Sample Exchange Posts
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Third-Party Disclosures & AI Attribution */}
        <section
          id="disclosures"
          className="scroll-mt-32 min-w-0 w-full overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:scroll-mt-24"
        >
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Layers aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                Transparency &amp; Attribution
              </span>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Third-Party Libraries, Services &amp; Generative AI Disclosures
              </h2>
            </div>
          </div>

          <div className="mt-5 flex min-w-0 flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4 sm:p-5">
                <h3 className="text-base font-bold text-foreground">
                  Maps, Geocoding, Cloud &amp; Typography
                </h3>
                <ul className="mt-2.5 flex flex-col gap-2 break-words text-sm leading-relaxed text-muted sm:text-[15px]">
                  <li>
                    <strong className="text-foreground">Map Tiles &amp; Search:</strong>{" "}
                    Leaflet &amp; React-Leaflet rendering{" "}
                    <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                      © OpenStreetMap contributors
                    </code>{" "}
                    tiles, plus OpenStreetMap Nominatim place search via{" "}
                    <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                      /api/geocode
                    </code>
                    .
                  </li>
                  <li>
                    <strong className="text-foreground">Backend &amp; Hosting:</strong>{" "}
                    Supabase (Postgres, Auth, RLS, RPCs) and Vercel deployment (
                    <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                      relieflink-bd.vercel.app
                    </code>
                    ).
                  </li>
                  <li>
                    <strong className="text-foreground">Fonts &amp; UI System:</strong>{" "}
                    Google Fonts (<code className="font-mono text-xs sm:text-[13px]">Inter</code>,{" "}
                    <code className="font-mono text-xs sm:text-[13px]">Plus Jakarta Sans</code>),{" "}
                    <code className="font-mono text-xs sm:text-[13px]">SolaimanLipi</code>{" "}
                    (
                    <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                      fonts.maateen.me
                    </code>
                    ), HeroUI v3, Tailwind CSS v4, Lucide Icons, Motion,
                    Recharts, and Zod.
                  </li>
                </ul>
              </div>

              <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4 sm:p-5">
                <h3 className="text-base font-bold text-foreground">
                  Team Work vs. Generative AI Assistance
                </h3>
                <ul className="mt-2.5 flex flex-col gap-2 break-words text-sm leading-relaxed text-muted sm:text-[15px]">
                  <li>
                    <strong className="text-foreground">Designed &amp; Owned by Team:</strong>{" "}
                    Domain C (SDG 17.17) framing, Feni/Noakhali workflow rules,
                    role scopes, bilingual terminology &amp;{" "}
                    <code className="font-mono text-xs sm:text-[13px]">DD/MM/YYYY</code>{" "}
                    UX decisions, database provisioning, and end-to-end testing.
                  </li>
                  <li>
                    <strong className="text-foreground">AI-Assisted Artifacts:</strong>{" "}
                    Coding agent assistance (Antigravity / Gemini) accelerated
                    UI component implementation, SQL migration/RLS drafting,
                    Vitest unit test scaffolding, and documentation structuring,
                    and generated synthetic demo portrait avatars (
                    <code className="break-all font-mono text-xs sm:break-normal sm:text-[13px]">
                      /images/avatars/*
                    </code>
                    ).
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Known Limitations & Adoption Proposal */}
        <section
          id="limitations"
          className="scroll-mt-32 min-w-0 w-full overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:scroll-mt-24"
        >
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <AlertTriangle aria-hidden="true" className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                Honest Boundaries &amp; Future Path
              </span>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Known Limitations &amp; Real-World Adoption Proposal
              </h2>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4 sm:p-5">
              <h3 className="text-base font-bold text-foreground">
                Current Technical Limitations (MVP)
              </h3>
              <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-muted sm:text-[15px]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0 flex-1">
                    Target unions use center point markers rather than full
                    administrative GIS polygon boundary shapefiles.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0 flex-1">
                    Requires online connectivity for Supabase sync and map
                    tiles; offline SMS or queued local storage sync is deferred.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0 flex-1">
                    Duplicate-aid alerts serve as transparent advisories rather
                    than hard locks so urgent multi-item deliveries can still
                    proceed.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0 flex-1">
                    Organization vetting and user provisioning are managed by
                    the Platform Admin rather than live external NGO Bureau
                    verification APIs.
                  </span>
                </li>
              </ul>
            </div>

            <div className="min-w-0 w-full rounded-xl border border-border bg-surface-secondary/45 p-4 sm:p-5">
              <h3 className="text-base font-bold text-foreground">
                Adoption &amp; Sustainability (Proposal)
              </h3>
              <p className="mt-1 text-xs font-medium text-accent">
                Proposed Post-Hackathon Pilot Roadmap
              </p>
              <ul className="mt-2.5 flex flex-col gap-2.5 text-sm leading-relaxed text-muted sm:text-[15px]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-success"
                  />
                  <span className="min-w-0 flex-1">
                    <strong className="text-foreground">Institutional Fit:</strong>{" "}
                    Proposed for District Disaster Management Committees (DDMCs),
                    BDRCS district cells, university clubs, and local NGO
                    consortia during monsoon readiness drills.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-success"
                  />
                  <span className="min-w-0 flex-1">
                    <strong className="text-foreground">Cost Model:</strong>{" "}
                    Free public &amp; volunteer access on an open core, funded by
                    optional institutional NGO hosting or CSR disaster-preparedness
                    sponsorships for dedicated SMS &amp; GIS layers.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </DocsShell>
    </div>
  );
}
