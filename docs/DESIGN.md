# DESIGN — ReliefLink

> Visual system, layout patterns, and UI state conventions for **ReliefLink** (*ত্রাণ সমন্বয়, এক প্ল্যাটফর্মে*).
> Built with **Tailwind CSS v4** and **HeroUI v3** (`@heroui/react`, `@heroui/styles`).
>
> Companion to `docs/PRD.md` (v1.0) and `docs/ARCHITECTURE.md` (v1.0).

---

## 1. Design Principles & Agent Usage

ReliefLink follows HeroUI v3's semantic design system (`https://heroui.com/react/DESIGN.md` principles):

| Principle | Implementation rule |
|---|---|
| **Semantic color** | Always use semantic HeroUI tokens (`bg-background`, `text-foreground`, `bg-surface`, `bg-surface-secondary`, `border-separator`, `border-border`, `text-muted`, `text-accent`). Never hardcode raw hex or mode-specific Tailwind color classes for surfaces or primary UI. |
| **Clear hierarchy** | Use content order, spacing, typography, and surface steps (`--background` → `--surface` → `--surface-secondary`) instead of heavy borders or shadows. |
| **Intentional emphasis** | Use **one primary CTA (`variant="primary"`) per view or context**. Reserve `--accent` for primary actions, active focus rings (`--focus`), and essential emphasis. |
| **Accessible interaction** | Preserve HeroUI v3 / React Aria focus rings, keyboard navigation, ARIA attributes, and form error states. Never use color alone to convey status—always pair status colors with text labels. |
| **Consistent geometry** | Follow HeroUI's 4px spacing rhythm (`--spacing: 0.25rem`) and shared radius scale (`--radius: 0.5rem`). |
| **Composition** | Start with HeroUI v3 components and compose their exported compound parts (`Card.Header`, `Alert.Content`, `Drawer.Dialog`). Do not install extra UI libraries. |

### HeroUI v3 Skill & Docs Reference
- Reference component docs matching the installed version in `node_modules/@heroui/react/docs/` or via the `heroui-react` MCP / `heroui-react` agent skill (`https://heroui.com/docs/react/getting-started/agent-skills`).
- In `app/globals.css`, always import `@import "tailwindcss";` **before** `@import "@heroui/styles";`. HeroUI v3 requires **no Provider** wrapper.

---

## 2. Color System (One Accent Color)

### 2.1 Single Brand Accent
ReliefLink uses **one brand accent color** (`Relief Teal`), paired with a crisp cool-slate light surface palette so the hero, navbar, cards, and map share one cohesive look:

| Token | Value | Role |
|---|---|---|
| `--accent` | `oklch(0.49 0.135 215)` | Primary CTA buttons, brand mark, focus outlines (`--focus`), active links/tags |
| `--accent-foreground` | `var(--snow)` (`oklch(0.9911 0 0)`) | Text/icons inside accent fills |

Do not introduce secondary brand colors (no purple/indigo gradients or multi-accent buttons).

### 2.2 Semantic Surface & Text Tokens (Humanitarian Slate-Teal Light Theme)
| Role | Token / Tailwind Utility | Usage |
|---|---|---|
| Page canvas | `bg-background` / `text-foreground` (`oklch(0.986 0.004 220)` / `oklch(0.205 0.02 235)`) | `<body>` (`site-backdrop` soft radial atmosphere) |
| Elevated card/panel | `bg-surface` (`oklch(1 0 0)`) | Hero panels, KPI cards, forms, data tables |
| Subtle inset container | `bg-surface-secondary` (`oklch(0.962 0.009 220)`) | Empty state cards, secondary callouts, legend boxes |
| Floating overlay | `bg-overlay` / `text-overlay-foreground` | Mobile `Drawer`, `AlertDialog`, popovers, dropdowns |
| Secondary text | `text-muted` (`oklch(0.49 0.018 235)`) | Captions, metadata, helper text, subtitles |
| Borders & dividers | `border-border` / `border-separator` | Card borders, sticky header, `Separator` |

### 2.3 Coverage Status Palette (Domain-Specific)
Status indicators reuse HeroUI's semantic status tokens and **must always pair color with a visible text label** (e.g., `<Chip color="danger"><Chip.Label>Uncovered</Chip.Label></Chip>`):

| Coverage Status | Meaning (PRD A4) | HeroUI Token / `Chip` Color |
|---|---|---|
| **Uncovered** | `0%` of affected households reached in window | `--danger` (`color="danger"`) |
| **Partial** | `1–69%` of affected households reached | `--warning` (`color="warning"`) |
| **Covered** | `≥70%` of affected households reached | `--success` (`color="success"`) |

---

## 3. Typography (One Primary Font + Bengali Companion)

- **Primary UI font:** **`Inter`** (`--font-inter`), loaded via `next/font/google`. Used as the single standard font across all English headings, navigation, controls, tables, and body text.
- **Bengali script companion:** **`Noto Serif Bengali`** (`--font-bengali`), loaded via `next/font/google` (`400`, `500`, `600`, `700`). Configured as the fallback in `--font-sans` for Bengali characters (`font-bengali` utility for explicit Bengali text) and promoted as the primary sans stack when `<html lang="bn">` is active.

### Type Scale
| Element | Classes | Notes |
|---|---|---|
| Page Title (`h1`) | `text-2xl font-bold tracking-tight sm:text-3xl` | One `h1` per page inside `PageHeader` |
| Section Heading (`h2`) | `text-lg font-semibold tracking-tight` | Major page sections |
| Card Title (`h3`) | `text-base font-semibold` | HeroUI `Card.Title` |
| Body Copy | `text-sm sm:text-base text-foreground` | Standard descriptions and paragraphs |
| Helper / Meta | `text-xs text-muted` or `text-sm text-muted` | Form descriptions, timestamps, synthetic labels |

---

## 4. Spacing & Radius

### 4.1 Spacing (4px Rhythm)
HeroUI defines `--spacing: 0.25rem` (`4px`). Stick to multiples of `4px`:

| Context | Classes | Pixels |
|---|---|---|
| App container | `mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8` | `16px` / `24px` / `32px` horizontal |
| Main vertical rhythm | `py-6 sm:py-8` | `24px` / `32px` |
| Page section spacing | `flex flex-col gap-6 sm:gap-8` | `24px` / `32px` |
| Card grid / columns | `grid gap-4 sm:gap-6` | `16px` / `24px` |
| Card internal padding | HeroUI `Card` default (`p-4`–`p-6`) | `16px`–`24px` |
| Action / chip cluster | `flex flex-wrap items-center gap-2` or `gap-3` | `8px` / `12px` |

### 4.2 Border Radius Scale
HeroUI defines `--radius: 0.5rem` (`8px`) and `--field-radius: calc(var(--radius) * 1.5)` (`12px`):

| Surface / Control | Radius |
|---|---|
| Buttons, Badges, Chips | HeroUI component defaults (`--radius` / pill) |
| Form fields (`TextField`, `Select`, `NumberField`) | HeroUI `--field-radius` (`12px`) |
| Cards (`Card`) & `Alert` banners | HeroUI default / `rounded-xl` (`12px`) |
| Hero panels & `Drawer` surfaces | `rounded-2xl` (`16px`) |

---

## 5. Shared Layout Architecture

All pages share one root shell in `app/layout.tsx`:

1. **`Header` (`components/layout/Header.tsx`)**
   - Sticky top bar (`sticky top-0 z-40 border-b border-separator bg-background/95 backdrop-blur`).
   - Brand lockup on the left: `ReliefLink` + Bengali tagline (`ত্রাণ সমন্বয়, এক প্ল্যাটফর্মে` in `font-bengali`).
   - Desktop navigation (`hidden md:flex`): routes (`/`, `/map`, `/docs`) using `buttonVariants` (`variant="secondary"` for active route, `"ghost"` otherwise) and a single primary `Sign in` CTA (`variant="primary"`).
   - Mobile navigation (`md:hidden`): HeroUI `<Drawer>` (`placement="right"`, `<Drawer.Backdrop variant="blur">`) triggered by an accessible icon `<Button aria-label="Open navigation menu">`.
2. **`<main>` Content Shell**
   - `mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8`.
3. **`PageHeader` (`components/layout/PageHeader.tsx`)**
   - Standardized top-of-page block containing optional status `<Chip>`, `h1` title, optional Bengali subtitle, concise description, and right-aligned action slot.
4. **`Footer` (`components/layout/Footer.tsx`)**
   - Top HeroUI `<Separator />`, SDG 17 Target 17.17 attribution, synthetic/simulated data notice, and quick links to `/map` and `/docs`.

---

## 6. Loading, Empty, and Error States

Every page and asynchronous section must use the standardized state components in `components/states/` rather than ad-hoc spinners or plain text.

### 6.1 Loading States (`LoadingState` + `app/loading.tsx`)
- **Initial route / page load (`variant="page"`):** Renders HeroUI `<Skeleton>` blocks matching the `PageHeader`, 3-column summary cards, and 2-column content layout so there is minimal layout shift (`CLS ≈ 0`).
- **Card grid / list reload (`variant="cards"` | `"list"`):** Renders proportional `<Skeleton>` placeholders (`rounded-xl` / `rounded-lg`).
- **Inline background fetch (`variant="inline"`):** Renders `<Spinner size="sm" color="accent" />` with a concise status message (`role="status"`).
- **Pending buttons:** Use HeroUI `<Button isPending>` with `<Spinner color="current" size="sm" />`.

### 6.2 Empty States (`EmptyState` + `app/not-found.tsx`)
- Rendered with HeroUI `<Card variant="secondary">` inside a dashed/subtle container (`border border-dashed border-border`).
- Contains: clear title (`Card.Title`), plain explanation of why no items appear (`Card.Description`), and at most **one** clear next step in `Card.Footer` (e.g., reset filters, log a delivery, or return home).
- Never render an empty `<table>` without an `EmptyState` fallback.

### 6.3 Error States (`ErrorState` + `app/error.tsx`)
- Rendered with HeroUI `<Alert status="danger">`, `<Alert.Indicator />`, and `<Alert.Content>` (`Alert.Title`, `Alert.Description`).
- Always provide plain-language recovery (a `Retry` `<Button size="sm" variant="danger">` calling `onRetry` / `reset`, or a safe link back to `/`).
- Never expose stack traces, SQL errors, environment variables, or internal keys in the UI.

---

## 7. Do's & Don'ts

| Do | Don't |
|---|---|
| Use HeroUI semantic tokens (`bg-surface`, `text-muted`, `border-separator`) | Hardcode `bg-white`, `bg-slate-50`, or multiple brand accent hues |
| Keep **one** primary action (`variant="primary"`) per section/form | Put multiple bright accent primary buttons side by side |
| Pair every status color (`danger` / `warning` / `success`) with a text label | Rely on color alone on chips, dots, or map markers |
| Use `<Skeleton>`, `<Card variant="secondary">`, and `<Alert status="danger">` for states | Show raw `"Loading..."` strings, blank screens, or raw error objects |
| Compose HeroUI v3 subcomponents (`Card.Header`, `Alert.Content`, `Drawer.Dialog`) | Mix HeroUI v2 props (`color="primary"` on `Button`, `HeroUIProvider`) |
