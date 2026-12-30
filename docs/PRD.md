# PRD — ReliefLink

> *ReliefLink — ত্রাণ সমন্বয়, এক প্ল্যাটফর্মে* (Relief coordination, on one platform)
>
> SEU CS Spark 2026 · Hackathon Round 1 (Online Preliminary) · 30 Dec 2026 6:00 PM → 31 Dec 2026 6:00 PM (BST)
> Status: **Final v1.0** · Team: 2 members (1 main developer) · Technical design is in `ARCHITECTURE.md`.

---

## 1. Domain & UN Target

| Item | Value |
|---|---|
| Domain | **Domain C — SDG 17: Partnerships for the Goals** |
| UN Target | **17.17** — Encourage and promote effective public, public-private and civil society partnerships |
| Focus-area fit (booklet) | "Cooperation across organisations and communities to share resources, knowledge, technology, or data for sustainable development." |

> The domain cannot be changed after submission. Only the declared domain is judged.

---

## 2. Problem & Target Users

**Problem.** When a disaster hits Bangladesh, relief comes from many groups at once: NGOs, volunteer groups, student clubs, private donors and local administration. They don't share data about **who is giving what, where, and when**. So aid piles up in easy-to-reach places, while remote places get little or nothing.

**Examples**
- **August 2024 Feni / Noakhali floods.** Relief trucks from many independent groups mostly unloaded near highways, district towns and roadside shelters. Accessible shelters got repeated supplies, while remote villages and char areas (e.g. parts of Parshuram, Fulgazi, Companiganj, Hatiya) waited days for help. Different groups often served the same places and skipped nearby ones, because there was no shared tracking.
- **Typical scenario (illustrative):** one roadside village gets food packs from five different groups in two days, while a village 10 km inside, reachable only by boat, gets nothing.
- **Spare resources stay hidden.** One group has extra water purifiers or boats while another group nearby badly needs them, and neither knows.

*Sources to cite in `/docs` and the video (verify before citing):* UN OCHA / ReliefWeb situation reports, CPD (cpd.org.bd), ODI Humanitarian Practice Network, BDRCS. No unverified statistics will be presented as fact.

**Target users**

| User | Their difficulty |
|---|---|
| **Organisation coordinator** (NGO / volunteer group / student club) | Doesn't know where other groups already delivered or plan to deliver, so aid gets duplicated |
| **Field volunteer** | Has no simple, shared place to record a delivery from the field |
| **Platform admin** (coordinating body) | Has no combined picture of coverage across organisations |
| **Public / donor** (no login) | Can't see which areas are still uncovered |

---

## 3. Main User Story, Problem, Solution

**Main user story**
> *As an organisation coordinator, I want to see on a map which areas are already covered or planned by other organisations before I send relief, so that my resources reach areas that still need help.*

**Solution.** ReliefLink is a shared web platform where organisations:
1. **Log** planned and completed relief deliveries per area.
2. **See** each area's coverage status (Uncovered / Partial / Covered) on a **map and a list**.
3. **Get warned** before planning a delivery to an area that is already covered or already planned by another organisation.
4. **Share** spare resources and post needs on an exchange board.
5. **Show** public totals and uncovered areas, with no login needed.

---

## 4. MVP — Must Have (only what the demo needs)

| ID | Feature | Roles |
|---|---|---|
| **F1** | **Login + role-based access** with pre-created demo accounts. No signup, email verification or approval is needed for judges. | All |
| **F2** | **Admin management**: Admin can add, edit and delete areas (name, district, upazila, map location, estimated affected households), organisations, users and any entry. **Only Admin can edit or delete.** | Admin |
| **F3** | **Log delivery**: create an entry with area, item category, quantity, households reached, date and status (*Planned* / *Delivered*). It is linked to the user's organisation. Users can mark their own organisation's *Planned* entry as *Delivered*. | Coordinator, Volunteer |
| **F4** | **Coverage map + list**: an interactive map where each area is a marker colour-coded by status (red = Uncovered, amber = Partial, green = Covered). Clicking a marker shows the area's details and which organisations delivered or planned there. Next to the map is a list of the same areas, filterable by status and district. | All (incl. public) |
| **F5** | **Duplicate warning**: when someone plans a delivery to an area that is *Covered*, or that already has a *Planned* delivery from another organisation, a warning lists the conflicting entries before saving. The user can cancel or continue; the warning advises but doesn't block. | Coordinator, Volunteer |
| **F6** | **Resource exchange board**: post an *Offer* or a *Request* (item, quantity, area). Another organisation can *Claim* it; the poster marks it *Fulfilled*. | Coordinator |
| **F7** | **Public dashboard** (no login): total deliveries, households reached, number of areas by status, uncovered-areas list, and a read-only map. | Public |
| **F8** | **`/docs` page** on the live site: overview, setup, demo credentials, third-party/AI disclosures, simulated-data labels, limitations. | Public |
| **F9** | **English / Bangla toggle**: English is the default. One click switches UI text (navigation, buttons, form labels, statuses, warning messages) to Bangla. Data such as area names is not translated. *If time runs short, this is the first feature moved to "Later".* | All |

**Seed data (synthetic):** 5 organisations, about 15–20 areas across Feni and Noakhali, and enough deliveries that all three statuses and at least one duplicate-warning case are visible.

**Demo accounts:**

| Account | Purpose |
|---|---|
| Admin | Full management |
| Coordinator — Org A | Main demo user |
| Coordinator — Org B | Shows the cross-organisation warning and claiming on the exchange board |
| Volunteer — Org A | Field logging |

---

## 5. Later (only if time remains, in priority order)

1. Charts (deliveries over time, by item category)
2. CSV export of deliveries
3. Date-range and item-category filters
4. Area boundary shapes (polygons) instead of markers
5. Audit log of Admin edits

---

## 6. Out of Scope

- Real money donations or payment processing
- Real beneficiary personal data (NID, phone numbers, names). **Synthetic data only.**
- Integration with real government or NGO systems or APIs
- Native mobile app (the web app is responsive instead)
- Offline / SMS reporting
- AI predictions or need forecasting
- Real-time chat or notifications
- Public self-registration of organisations or users
- Editing or deleting by non-Admin users

---

## 7. Acceptance Tests (MVP)

| ID | Given | When | Then |
|---|---|---|---|
| **F1-a** | Demo Admin credentials from `/docs` | Admin logs in | Admin dashboard opens; admin pages are accessible |
| **F1-b** | Logged in as Volunteer | Volunteer opens an admin URL or calls an admin API | Denied (redirect / 403) |
| **F1-c** | Not logged in | User opens a protected page | Redirected to login. Public dashboard and `/docs` still open |
| **F2-a** | Logged in as Admin | Admin adds a valid area | Area appears in the list and on the map as *Uncovered* (red) |
| **F2-b** | Logged in as Admin | Admin submits an area with empty name or negative households | Validation error; nothing saved |
| **F2-c** | Logged in as Coordinator | Coordinator tries to edit or delete any entry (UI or API) | No edit or delete option in the UI; the API returns 403 |
| **F3-a** | Logged in as Volunteer | Volunteer submits a valid *Delivered* entry | Saved under the user's organisation; the area's status and marker colour update |
| **F3-b** | Logged in as Coordinator | Coordinator submits quantity ≤ 0 or no area | Validation error; nothing saved |
| **F3-c** | Org A has a *Planned* entry | A user of Org A marks it *Delivered* | Status changes; a user of Org B cannot do this |
| **F4-a** | Seed data loaded | Any user opens the coverage page | Map markers and list show the correct status and colour according to the coverage rule (A4); the list filter works |
| **F4-b** | Coverage page open | User clicks a marker | A popup shows area details and contributing organisations |
| **F5-a** | Area X has a *Planned* entry from Org A | Org B user plans a delivery to Area X | Warning lists Org A's entry; the user can cancel or continue |
| **F5-b** | Area Y is *Uncovered* with nothing planned | A user plans a delivery to Area Y | No warning; saved directly |
| **F6-a** | Logged in as Coordinator, Org A | Coordinator posts an *Offer* | Visible on the board to all coordinators |
| **F6-b** | Open offer from Org A | Org B coordinator clicks *Claim* | Status becomes *Claimed (Org B)*; Org A can mark it *Fulfilled* |
| **F7-a** | Not logged in | Visitor opens the public dashboard | Totals, uncovered list and map match the database |
| **F8-a** | Live site | Judge opens `/docs` | All required sections are present (§9) |
| **F9-a** | Any page, English | User clicks the language toggle | UI text switches to Bangla; the choice persists after page reload |

All tests are written as repeatable automated tests in the repo where feasible, and run against the seed data.

---

## 8. Scoring Criteria → Covering Feature / Action

| Track | Criterion | Marks | Covered by |
|---|---|---|---|
| Submission (30) | Video: presentation & communication | 5 | Scripted ≤3:00 video, English narration: Problem → Solution → Demo → Impact → Adoption |
| | Video: demonstration quality | 5 | Live walkthrough across roles (F1–F7), Bangla toggle (F9); simulated data labelled |
| | Live: accessibility & availability | 5 | Public HTTPS deployment; F7 and F8 work without login; demo accounts |
| | Live: UI/UX & usability | 5 | Colour-coded map and list (F4), simple forms (F3, F6), clear warning (F5), language toggle (F9) |
| | Live: responsiveness & compatibility | 5 | Responsive layout (map and list stack on mobile); tested on mobile and desktop browsers |
| | `/docs` completeness & disclosures | 5 | F8 + README.md |
| Automated (20) | Functional testing & reliability | 5 | Automated tests from §7; input validation |
| | Code quality & architecture | 5 | Clean structure (ARCHITECTURE.md), linting, consistent naming |
| | Performance & scalability | 5 | Lightweight pages, paginated lists, indexed queries |
| | Automated security audit | 5 | Hashed passwords, server-side role checks, secrets in env vars, no committed `.env`, no known-vulnerable dependencies |
| Human (50) | Idea uniqueness & innovation | 10 | Shared cross-organisation coverage map + duplicate warning (F4, F5) |
| | Problem understanding & relevance | 15 | §2 problem with 2024 flood examples; Target 17.17 fit |
| | Practical feasibility | 10 | Web-only, free-tier hosting, no paid APIs; Bangla support (F9); adoption plan (§10) |
| | Real-world impact | 15 | F5 prevents duplicates, F4 shows gaps, F6 moves spare resources; simulated metrics labelled |

---

## 9. Deliverables & Limits (from the booklet)

**Required deliverables (submitted by the Team Leader on https://csspark.ieeecsseu.org/)**
- **Project info:** title, domain, UN target number, intended users, problem statement, working features, known limitations
- **Live app:** direct **HTTPS** link, all services running, public, no local setup, payment or personal signup needed
- **Demo credentials:** pre-created login for **Admin and every role**, in the submission form **and** `/docs`
- **Demo video:** public YouTube or Google Drive link, **max 3:00** including titles and credits, Bangla or English narration or captions
- **`/docs`:** overview, system setup, demo credentials, third-party/AI disclosures, limitations
- **Source code:** **public** GitHub repo, exact commit ID, full round commit history, dependency versions, build and run instructions
- **Test materials:** synthetic sample data, setup steps, repeatable tests

**Hard rules**
- New repo created after 30 Dec 6:00 PM; built from scratch; progressive commits; no copied, cloned or migrated code
- **No commit after 31 Dec 2026, 6:00 PM BST** (immediate disqualification)
- Repo can be private during the round; it must be **public before submission**. Repo, live app and video stay public until results
- Every third-party library, API, asset, map tile provider and AI tool is disclosed in `/docs` **and** README.md, separating what the tool did from what the team built
- All mocked or simulated data is **labelled** in the video and docs; presenting simulated features as real means disqualification
- No real personal data; no real API keys committed
- Only registered teammates work on the project; no outside help

---

## 10. Adoption & Business Model (for the video, not a build requirement)

- **Adopters:** NGOs, volunteer groups and student organisations doing disaster relief, plus a coordinating body as Admin (e.g. a district-level relief coordination cell)
- **Reach:** start with university clubs and NGO networks, then district administration
- **Funding / maintenance:** free for organisations; funded by humanitarian grants or CSR. *This is a proposal, not a confirmed partnership.*

---

## 11. Assumptions

| # | Assumption |
|---|---|
| A1 | Responsive **web app** only |
| A2 | Areas use **real public place names** (Feni / Noakhali upazilas and unions) with approximate map coordinates. Household counts and all deliveries are **synthetic** |
| A3 | Roles: **Admin, Organisation Coordinator, Field Volunteer**, plus Public (no login). Volunteers log deliveries only for their own organisation |
| A4 | **Coverage rule** (configurable placeholder): based on *Delivered* entries in the last **7 days**. Uncovered = 0% of affected households reached, Partial = 1–69%, Covered = ≥70% |
| A5 | The duplicate warning advises but doesn't block |
| A6 | "Only Admin edits" means only Admin can change or delete record *content*. Changing status on your own org's records (*Planned → Delivered*, *Claimed → Fulfilled*) and claiming an offer are allowed workflow actions |
| A7 | The map uses an open-source map library and free map tiles (disclosed); no paid services |
| A8 | Impact numbers in the video come from simulated seed data and are labelled as such |
| A9 | Video narration is in English; the Bangla toggle is shown on screen |
