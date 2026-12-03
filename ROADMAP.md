# ArchSaga — Phased Development Checklist (`ROADMAP.md`)

## Phase 1: Foundation Documentation & Interactive UI MoodBoard
- [x] `PRD.md` — Complete worldwide business requirements, user roles, Smart Match, 3D Explorer, 5-tab Studio Dashboard, News Portal, and 3-step Super Admin workflows
- [x] `DESIGN.md` — Minimalist Monochrome Spatial UI palette, `Plus Jakarta Sans` typography, geometry, brief/media rules, and Leaflet/D3/3D rules
- [x] `ARCHITECTURE.md` — Vanilla HTML/CSS/JS + Cloudflare Pages/D1/KV/R2/Resend architecture and folder tree
- [x] `MEMORY.md` — Permanent IDE ruleset and cross-session constraints
- [x] `ROADMAP.md` — Phased execution tracker
- [x] `moodboard.html` — Standalone interactive UI Design MoodBoard & component showcase *(Awaiting User Approval before Phase 2)*

---

## Phase 2: Shared Design System & Unified State Engine
- [ ] `shared/design-system.css` — Canonical CSS variables, `Plus Jakarta Sans` typography scale, monochrome pill buttons, card elevations, `.leaflet-tile-pane` grayscale filter, native `<dialog>` & `[popover]` animations, and responsive grid utilities
- [ ] `shared/archsagas-core.js` — Unified client/admin state store (`BroadcastChannel` + `localStorage` + API adapter), multi-currency normalization (`USD`, `INR`, `GBP`, `AED`, `SGD`, `JPY`, `EUR`), Smart Match scoring engine, statutory licensing board catalog, and toast/modal helpers

---

## Phase 3: Public Worldwide Frontend & Studio Workspace (`frontend/`)
- [ ] `frontend/index.html` — Interactive D3.js 3D rotatable globe hero with country density callouts (`06 | India`), split-screen grayscale Leaflet spatial map with floating fee pills, cascading filters, shortlist comparison modal, live broadcast banner, and support ticket modal
- [ ] `frontend/smart-match.html` — Multi-currency project brief builder, compatibility scoring engine, estimated design fee calculator, and one-click prefilled inquiry redirect
- [ ] `frontend/3d-spaces.html` — Interactive 3D concave room cutaway carousel with architectural typology switcher and material specification hotspots
- [ ] `frontend/news.html` — Country Edition (`Global`, `India`, `United States`, `United Kingdom`, `UAE`, `Singapore`, `Japan`, `Germany`) × Category (`Sustainability`, `Policy & Codes`, `Residential Design`, `Luxury & Hospitality`, `Materials & Tech`, `Fee Benchmarks`) editorial portal
- [ ] `frontend/architect-profile.html` — Studio monograph profile, statutory verification badge, built project gallery (`1200x650px` banners), service & fee tiers, and prefilled client inquiry form
- [ ] `frontend/auth.html` — Worldwide studio registration & sign-in supporting national licensing boards (`COA`, `AIA/NCARB`, `RIBA/ARB`, `BOA`, `JIA`, `BAK`, `Dubai Municipality`) and billing currency selection
- [ ] `frontend/dashboard.html` — 5-Tab Studio Dashboard (Overview & Analytics, Inquiries Pipeline, Portfolio Projects CRUD, Services & Fee Tiers CRUD, Studio Profile & Currency Settings)

---

## Phase 4: Worldwide Super Admin Control Center (`superadmin/`)
- [ ] `superadmin/login.html` — 3-Step Authentication Gate (Master Credentials → 6-digit Email OTP → 6-digit TOTP Authenticator 2FA)
- [ ] `superadmin/dashboard.html` — Global Command Overview with worldwide KPIs, verification queue summary, and regional studio distribution
- [ ] `superadmin/studios.html` — Global Studios & Statutory License Verification (`Approve`, `Suspend`, `Featured Spotlight`)
- [ ] `superadmin/support.html` — Support Resolution Desk synced with frontend support ticket modal
- [ ] `superadmin/broadcast.html` — Worldwide / Country live announcement banner publisher
- [ ] `superadmin/notifications.html` — Automated trigger rules & notification dispatch logs
- [ ] `superadmin/news.html` — Country & Category Architectural News CMS (`1200x650px` JPG banner manager + publish workflow)
- [ ] `superadmin/security.html` — Immutable 2FA & mutation security audit logs

---

## Phase 5: Cloudflare Serverless Backend & Production Bindings
- [ ] `wrangler.toml` — Cloudflare Pages configuration with D1, KV, R2, and Resend environment bindings
- [ ] `migrations/0001_initial_schema.sql` — Relational SQLite schema for studios, projects, service tiers, inquiries, news, broadcasts, support tickets, and immutable audit logs
- [ ] `functions/api/bootstrap.ts` — Edge hydration payload (directory, active broadcasts, news editions, FX rates)
- [ ] `functions/api/architects.ts` — Directory queries, studio onboarding, profile/portfolio mutations, and admin verification endpoints
- [ ] `functions/api/inquiries.ts` — Smart Match brief submission, studio pipeline status transitions, and support ticket intake/resolution
- [ ] `functions/api/news.ts` — Dual-filter Country + Category editorial feed and Super Admin CMS endpoints
- [ ] `functions/api/admin-auth.ts` — 3-Step Super Admin authentication, Resend Email OTP dispatch, TOTP verification, and immutable audit logging
