# ArchSaga — The Architects Directory
## Product Requirements Document (PRD)

**Document Status:** Phase 1 — Foundation Specification  
**Platform Name:** ArchSaga — The Architects Directory  
**Scope:** Global Architects Directory, Multi-Currency Smart Matchmaker, Country & Category Architectural News Portal, Architect Studio Workspace, and Super Admin Control Center.

---

## 1. Platform Overview & Vision

**ArchSaga** is a worldwide architectural discovery, matchmaking, and editorial platform where licensed architects and design studios from any country can register, verify statutory credentials, showcase built projects, and receive pre-qualified project briefs from homeowners, private clients, and real estate developers.

Unlike generic contractor marketplaces, ArchSaga treats architecture with monograph-grade clarity:
- **Global Discovery, Local Precision:** Seamless exploration from an interactive 3D global view down to neighborhood-level monochrome spatial maps.
- **Currency-Normalized Matchmaking:** Clients specify budgets in their local currency (`USD`, `INR`, `GBP`, `AED`, `SGD`, `JPY`, `EUR`), while studios publish fees in their billing currency; ArchSaga normalizes budgets and estimates design fees transparently.
- **Statutory Trust:** Every listed studio is tied to its national/regional licensing body (`COA`, `AIA/NCARB`, `RIBA/ARB`, `BOA`, `JIA`, `BAK`, `Dubai Municipality`, etc.) and audited through the Super Admin verification desk.
- **Unified Ecosystem:** Public discovery pages, Architect Studio Workspace, Editorial News Portal, and Super Admin Control Center share a single unified state schema so approvals, featured spotlights, broadcast banners, and articles synchronize immediately across the platform.

---

## 2. User Roles & Detailed Workflows

### 2.1 Homeowners / Clients & Developers

#### A. Global Discovery (3D Globe Hero & Split-Screen Spatial Explorer)
- **Interactive 3D Rotatable Globe Hero:**
  - Powered by D3.js orthographic projection + TopoJSON world geometry.
  - Displays active studio density callouts by country (e.g., `06 | India`, `14 | United States`, `09 | United Kingdom`, `05 | UAE`).
  - Clicking a country callout or rotating/selecting a nation filters the directory and smoothly transitions into the regional view.
- **Split-Screen Monochrome Spatial Map Explorer:**
  - Left/Main Pane: Curated architectural studio cards (with multi-image carousel dots, statutory verification badge, rating pill, typology/style specs, and per-sq.ft / percentage fee indicator).
  - Right/Sticky Pane: Keyless OpenStreetMap grayscale spatial map with interactive studio fee pills (`₹145/sq.ft • Ahmedabad`, `$18/sq.ft • Austin`, `£16/sq.ft • London`). Clicking a map pin highlights the corresponding studio card and vice versa.
- **Cascading Multi-Stage Filters:**
  - `Country` → `City` → `Max Budget` (normalized across `USD`, `INR`, `GBP`, `AED`, `SGD`, `JPY`, `EUR`) → `Typology` (`Villa`, `Residential`, `Interior`, `Commercial`) → `Architectural Style` (`Brutalist`, `Tropical Modernism`, `Minimalist`, `Biophilic`, `Heritage Adaptive Reuse`, `High-Tech`).

#### B. Global Smart Match (`smart-match.html`)
- **Multi-Currency Brief Builder:**
  - Clients select project country/city, plot/built-up area (`sq.ft` or `sq.m`), project typology, architectural style preferences, timeline, and budget in local currency (`USD`, `INR`, `GBP`, `AED`, `SGD`, `JPY`, `EUR`).
- **Match Scoring & Fee Estimation Engine:**
  - Computes a deterministic compatibility score (`0–100%`) per studio based on typology alignment, style affinity, budget-to-fee fit (after currency normalization), regional licensing coverage, and studio availability.
  - Calculates an estimated architectural design fee range in the client's chosen currency alongside the studio's native billing currency.
- **One-Click Brief Prefill:**
  - Selecting a matched studio navigates to `architect-profile.html` with the project brief parameters pre-populated in the inquiry form, keeping structured brief text clean and focused without decorative UI icon clutter.

#### C. 3D Spatial Explorer (`3d-spaces.html`)
- **Interactive 3D Concave Room Cutaway Carousel:**
  - CSS 3D perspective carousel allowing clients to rotate through signature architectural typologies (e.g., *Cantilevered Courtyard Villa*, *Timber-Concrete Pavilion*, *Monochrome Penthouse Interior*, *Daylit Commercial Atrium*).
  - **Interior Material Hotspots:** Interactive spatial pins inside each cutaway reveal structural materials, daylighting strategy, passive cooling specs, and link directly to studios specializing in that typology.

#### D. Shortlist Comparison & Support Desk Integration
- **Shortlist & Side-by-Side Comparison Modal:**
  - Clients can save studios to a persistent shortlist and open a side-by-side comparison modal contrasting statutory board verification, base fee/sq.ft, normalized total fee estimate, minimum project size, lead time, and signature typologies.
- **Frontend Support Ticket Modal:**
  - Accessible from global navigation and dashboard views; submits structured support inquiries (`Category`, `Subject`, `Priority`, `Brief Description`, `Contact Email`) directly into the Super Admin Support Resolution Desk queue.

---

### 2.2 Architects / Design Studios

#### A. Worldwide Registration & Credential Onboarding (`auth.html`)
- **International Licensing Board Support:**
  - Studios select their country of registration and statutory board:
    - India — `COA (Council of Architecture)`
    - United States — `AIA / NCARB`
    - United Kingdom — `RIBA / ARB`
    - UAE — `Dubai Municipality / RIBA Gulf`
    - Singapore — `BOA (Board of Architects)`
    - Japan — `JIA (Japan Institute of Architects)`
    - Germany — `BAK (Bundesarchitektenkammer)`
    - International / Other — Custom statutory registration body + license ID.
- **Billing & Fee Configuration:**
  - Studios choose their primary billing currency (`USD`, `INR`, `GBP`, `AED`, `SGD`, `JPY`, `EUR`), fee model (`Per Sq.Ft`, `Per Sq.M`, `Percentage of Construction`, `Fixed Stage Retainer`), and upload/attach registration reference metadata for Super Admin verification.

#### B. 5-Tab Studio Dashboard (`dashboard.html`)
1. **Tab 1 — Overview & Analytics:**
   - Profile views, Smart Match appearances, active inquiry count, conversion rate, verification status badge (`Pending Review`, `Verified`, `Featured Spotlight`, `Suspended`), and recent activity feed.
2. **Tab 2 — Client Inquiries Pipeline:**
   - Manage incoming pre-qualified project briefs across a 4-stage status pipeline: `New` → `In Discussion` → `Proposal Sent` → `Closed`.
   - View clean, structured client specifications (location, area, normalized budget, typology, timeline) and log studio notes/responses.
3. **Tab 3 — Portfolio Projects CRUD:**
   - Create, edit, reorder, and delete built projects with title, location, completion year, typology, architectural style, area, narrative brief, and optimized JPG imagery (`1200x650px` cover banner specification).
4. **Tab 4 — Services & Fee Tiers CRUD:**
   - Define structured service packages (e.g., *Concept & Schematic Design*, *Full Architectural + BIM Execution*, *Turnkey Interior Architecture*) with deliverables, timelines, and pricing in the studio's billing currency.
5. **Tab 5 — Studio Profile & Currency Settings:**
   - Update studio biography, principal architect details, office coordinates (for the spatial map), supported languages, statutory license details, and primary billing currency.

---

### 2.3 Editorial Readers (Country & Category News Portal)

#### Country & Category Filtering (`news.html`)
- **Simultaneous Dual-Axis Filtering:**
  - **Country Edition:** `Global`, `India`, `United States`, `United Kingdom`, `UAE`, `Singapore`, `Japan`, `Germany`.
  - **Editorial Category:** `Sustainability`, `Policy & Codes`, `Residential Design`, `Luxury & Hospitality`, `Materials & Tech`, `Fee Benchmarks`.
- **Reading Experience:**
  - Featured editorial hero (`1200x650px` JPG banner), clean monograph-style article cards with Country Edition + Category pills, estimated read time, publication date, and full article reader view/drawer.
- **CMS Synchronization:**
  - Articles published, edited, or archived in the Super Admin News CMS appear immediately in the frontend portal.

---

### 2.4 Super Admin Control Center (`superadmin/`)

#### A. 3-Step High-Security Authentication (`superadmin/login.html`)
1. **Step 1 — Master Credentials:** Admin email/username and master password validation with rate-limit lockout tracking.
2. **Step 2 — 6-Digit Email OTP:** Time-limited 6-digit one-time passcode dispatched via Resend email API (with verifiable sandbox/demo OTP simulation in static mode).
3. **Step 3 — 6-Digit TOTP Authenticator 2FA:** Time-based one-time password verification before issuing an authenticated Super Admin session token and logging the event.

#### B. Super Admin Modules (8 Dedicated Pages)
1. **Global Command Overview (`dashboard.html`):** Real-time KPIs across studios by country, verification queue count, active inquiries, support SLA metrics, and live platform health.
2. **Global Studios & Statutory License Verification (`studios.html`):** Inspect studio applications, verify statutory license IDs (`COA`, `AIA/NCARB`, `RIBA/ARB`, `BOA`, `JIA`, `BAK`, etc.), and toggle `Approve`, `Suspend`, or `Featured Spotlight` (immediately reflected on frontend discovery).
3. **Support Resolution Desk (`support.html`):** Triage and resolve tickets submitted from the frontend Support modal, assign status (`Open`, `In Progress`, `Resolved`), and record resolution notes.
4. **Worldwide / Country Broadcast Center (`broadcast.html`):** Compose and publish live top announcement banners targeted either `Worldwide` or to specific `Country Editions` (e.g., regulatory code updates or featured awards), with start/expiry toggles and instant frontend sync.
5. **Notification Center (`notifications.html`):** Configure automated trigger rules (e.g., *New Studio Registration Alert*, *High-Value Smart Match Brief*, *License Expiry Reminder*, *Support Escalation*) and inspect dispatched notification logs.
6. **Country & Category News CMS (`news.html`):** Create, edit, categorize, assign Country Edition, upload `1200x650px` JPG banner URLs, and publish/unpublish editorial articles.
7. **Immutable 2FA Security Audit Logs (`security.html`):** Append-only audit trail recording every admin login step, OTP/TOTP verification attempt, studio status mutation, broadcast publication, and security configuration change with timestamp, actor, action, and IP/device metadata.

---

## 3. Non-Functional & Compliance Requirements

- **Performance:** Zero heavy frontend JS frameworks; fast initial paint using Vanilla HTML5, CSS3, and modular ES5/ES6 Vanilla JS.
- **Accessibility:** Semantic HTML5 landmarks, keyboard-navigable controls, native `<dialog>` modals, accessible `popover="manual"` notifications, WCAG AA text contrast (`#111111` on `#FFFFFF` / `#F4F5F7`), and `prefers-reduced-motion` compliance.
- **Media Discipline:** Banner imagery standardized to optimized `1200x650px` JPG format; structured project briefs and specification cards remain crisp and text-focused without decorative UI icon clutter.
- **Map Independence:** Keyless OpenStreetMap tiles with grayscale spatial styling by default; optional environment override if custom tile providers are configured in production.
