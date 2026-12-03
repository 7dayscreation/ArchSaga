# ArchSaga — Technical Stack & Folder Architecture (`ARCHITECTURE.md`)

**Architecture Principle:** Lightweight, zero-build-overhead Vanilla HTML5, CSS3, and Vanilla JavaScript on the client, backed by a unified client/edge state contract and Cloudflare serverless infrastructure (Pages, D1, KV, R2, Resend).

---

## 1. Technology Stack

### Frontend & UI Layer
- **Markup & Styling:** Semantic HTML5 + Vanilla CSS3 (`shared/design-system.css` with CSS Custom Properties, Grid, Flexbox, native `<dialog>`, `[popover]`, and `@supports` progressive enhancement).
- **Client Logic:** Modular Vanilla ES JavaScript (`shared/archsagas-core.js`) providing reactive state synchronization, currency normalization, Smart Match scoring, and local/API persistence.
- **Spatial & Visualization Libraries (Lightweight CDN / Local):**
  - **Leaflet.js:** Interactive split-screen monochrome street/context maps using keyless OpenStreetMap tiles.
  - **D3.js + TopoJSON:** Orthographic rotatable 3D world globe hero with country density callouts.
  - **Lucide Icons:** Crisp monochrome vector iconography used selectively for functional UI controls.

### Backend & Edge Infrastructure (Cloudflare)
- **Hosting & Edge Routing:** Cloudflare Pages + Pages Functions (`functions/api/*.ts`).
- **Primary Relational Database:** Cloudflare D1 (SQLite) defined in `migrations/0001_initial_schema.sql`.
- **Session, OTP & Rate-Limit Cache:** Cloudflare KV (ephemeral 6-digit Email OTPs, TOTP replay protection, admin session tokens, and live FX rate snapshots).
- **Media Storage:** Cloudflare R2 (studio portfolio `1200x650px` JPG banners, project gallery photos, statutory license documents).
- **Transactional Email:** Resend API (6-digit Super Admin Email OTP delivery, client inquiry notifications, studio verification status emails).

---

## 2. Target Folder Structure

```text
ArchSaga/
├── PRD.md                          # Product requirements & role workflows
├── DESIGN.md                       # Monochrome spatial UI & token system
├── ARCHITECTURE.md                 # Stack, folder tree & edge contracts
├── MEMORY.md                       # Persistent IDE rules & constraints
├── ROADMAP.md                      # Phased build checklist
├── moodboard.html                  # Standalone interactive UI MoodBoard
├── wrangler.toml                   # Cloudflare Pages, D1, KV, R2 bindings
│
├── assets/
│   ├── images/
│   │   ├── archsaga.svg            # Primary vector wordmark
│   │   └── archsaga.png            # Raster fallback / OG asset
│   ├── fonts/                      # Optional local Plus Jakarta Sans assets
│   └── ...
│
├── shared/
│   ├── design-system.css           # Master design tokens, typography, cards, map & modal CSS
│   └── archsagas-core.js           # Unified state store (Frontend <-> Super Admin), FX engine & API client
│
├── frontend/
│   ├── index.html                  # 3D Globe Hero + Split-Screen Monochrome Map Explorer
│   ├── smart-match.html            # Multi-currency Smart Matchmaker & fee estimator
│   ├── 3d-spaces.html              # 3D Concave Room Cutaway Carousel & material hotspots
│   ├── news.html                   # Country & Category Architectural News Portal
│   ├── architect-profile.html      # Studio showcase, fee tiers & prefilled inquiry form
│   ├── auth.html                   # Worldwide Studio Registration & Login (statutory boards)
│   └── dashboard.html              # 5-Tab Architect Studio Workspace
│
├── superadmin/
│   ├── login.html                  # 3-Step Auth (Credentials -> Email OTP -> TOTP 2FA)
│   ├── dashboard.html              # Global Command Overview & live metrics
│   ├── studios.html                # Global Studios & Statutory License Verification
│   ├── support.html                # Frontend Support Ticket Resolution Desk
│   ├── broadcast.html              # Worldwide / Country Live Announcement Banner Center
│   ├── notifications.html          # Automated Trigger Rules & Dispatch Logs
│   ├── news.html                   # Country & Category News CMS
│   └── security.html               # Immutable 2FA & Mutation Security Audit Logs
│
├── migrations/
│   └── 0001_initial_schema.sql     # Cloudflare D1 relational schema
│
└── functions/
    └── api/
        ├── bootstrap.ts            # Public/admin initial hydration payload (studios, news, broadcasts, FX)
        ├── architects.ts           # Directory query, studio registration, profile & verification mutations
        ├── inquiries.ts            # Smart Match brief submission, status pipeline & support tickets
        ├── news.ts                 # Country & Category editorial feed + CMS CRUD
        └── admin-auth.ts           # 3-step Super Admin auth (Credentials, Resend OTP, TOTP 2FA) + audit log
```

---

## 3. Unified State & Synchronization Architecture

Both `frontend/` and `superadmin/` share `shared/archsagas-core.js` so that every view operates on one canonical schema:

```mermaid
flowchart LR
    UI["Frontend Pages (frontend/*.html)"] <--> Core["shared/archsagas-core.js (Unified State Store + FX Engine)"]
    Admin["Super Admin Console (superadmin/*.html)"] <--> Core
    Core <--> Local["Browser Persistence (localStorage / BroadcastChannel)"]
    Core <--> Edge["Cloudflare Pages Functions (/functions/api/*)"]
    Edge <--> D1["Cloudflare D1 (SQLite)"]
    Edge <--> KV["Cloudflare KV (OTP / Sessions / FX)"]
    Edge <--> R2["Cloudflare R2 (JPG Media)"]
    Edge --> Resend["Resend Email API (OTP & Brief Alerts)"]
```

### Canonical State Slices (`ArchSagaState`)
1. `studios[]`: Studio records with `id`, `name`, `country`, `city`, `lat`, `lng`, `licensingBoard`, `licenseNumber`, `verificationStatus` (`pending | verified | spotlight | suspended`), `currency`, `baseFeePerSqFt`, `typologies[]`, `styles[]`, `projects[]`, `serviceTiers[]`.
2. `inquiries[]`: Client briefs with `id`, `studioId`, `clientName`, `clientEmail`, `country`, `city`, `areaSqFt`, `clientCurrency`, `budgetAmount`, `normalizedUsdBudget`, `matchScore`, `status` (`New | In Discussion | Proposal Sent | Closed`).
3. `news[]`: Editorial articles with `id`, `title`, `countryEdition`, `category`, `bannerUrl` (`1200x650px` JPG), `excerpt`, `body`, `publishedAt`, `status`.
4. `broadcasts[]`: Live banner announcements with `id`, `targetCountry` (`Worldwide` or country code), `message`, `ctaLabel`, `ctaUrl`, `active`.
5. `supportTickets[]`: Tickets created via the frontend Support modal and resolved in `superadmin/support.html`.
6. `notificationRules[]` & `auditLogs[]`: Automated Super Admin trigger rules and append-only 2FA/mutation security logs.

---

## 4. Multi-Currency Normalization Contract

- **Supported Currencies:** `USD`, `INR`, `GBP`, `AED`, `SGD`, `JPY`, `EUR`.
- **Normalization Formula:**
  - All budgets and studio per-sq.ft fees convert through a base `USD` reference table (`FX_RATES_TO_USD`) cached in `archsagas-core.js` and refreshed via KV/bootstrap in production.
  - Display formatting uses `Intl.NumberFormat` with locale-aware symbols (`$`, `₹`, `£`, `AED`, `S$`, `¥`, `€`) and zero precision drift on comparison.

---

## 5. Relational Database Schema Preview (`migrations/0001_initial_schema.sql`)

Core tables to be created in Phase 5:
- `studios` — Studio profile, geolocation (`lat`, `lng`), statutory board, license ID, billing currency, verification & spotlight flags.
- `portfolio_projects` — Foreign key `studio_id`, typology, style, completion year, `1200x650px` JPG banner R2 key.
- `service_tiers` — Foreign key `studio_id`, tier title, fee structure, deliverables JSON.
- `inquiries` — Foreign key `studio_id`, normalized budget, Smart Match score, pipeline status.
- `news_articles` — Country edition, category, slug, JPG banner key, publish status.
- `broadcasts` — Target country edition, message, active flag, expiry timestamp.
- `support_tickets` — Reporter email, category, priority, resolution status, admin notes.
- `admin_users` & `audit_logs` — TOTP secret reference, immutable append-only security and action audit log.
