# ArchSaga — IDE Permanent Memory & Engineering Constraints (`MEMORY.md`)

Read and enforce these non-negotiable rules across every session and file edit:

1. **Separate Multi-Page Architecture:**
   - Every view MUST be built as a separate, cleanly linked HTML file (`frontend/*.html` and `superadmin/*.html`) sharing `shared/design-system.css` and `shared/archsagas-core.js`.
   - Never collapse distinct workflows into a monolithic single-page React/Vue bundle.

2. **Lightweight Vanilla Stack Only:**
   - Always use lightweight Vanilla HTML5, CSS3, and Vanilla JavaScript unless explicitly instructed otherwise.
   - Zero heavy frontend frameworks (no React, Angular, Vue, Svelte, or Tailwind build pipelines).
   - Permitted specialized libraries: Leaflet.js (maps), D3.js + TopoJSON (3D globe), and Lucide icons.

3. **Keyless Maps & Monochrome Spatial Styling:**
   - Never hardcode paid map API keys (Google Maps, Mapbox tokens, etc.).
   - Default to keyless OpenStreetMap tiles with optional environment key override in edge config.
   - Always style Leaflet map tiles into monochrome grayscale via `.leaflet-tile-pane { filter: grayscale(100%) brightness(105%) contrast(90%); }`.

4. **Single Unified State Schema:**
   - Frontend (`frontend/`) and Super Admin (`superadmin/`) MUST stay synchronized via the single unified state schema in `shared/archsagas-core.js` (and Cloudflare D1/KV APIs in production).
   - Studio approvals, Featured Spotlights, Broadcast banners, Support tickets, and News CMS articles mutated in Super Admin must reflect immediately in the Frontend.

5. **Design & Content Discipline (`DESIGN.md`):**
   - Strictly follow the Minimalist Monochrome Spatial UI with Primary Brand Color `#E96E28` (`#F4F5F7` canvas, `#FFFFFF` cards, `#111111` ink, `#6E7179` secondary, `#9FA3AD` muted, `#E5E7EB` borders, `#2563EB` spatial blue, `#10B981` emerald, `#F59E0B` amber, `#EF4444` rose).
   - Typography: `Satoshi` font family via [`assets/fonts/fonts.css`](file:///c:/xampp/htdocs/ArchSaga/assets/fonts/fonts.css) (`400–500` for all titles/headings, `600` strict maximum for bold/emphasis/buttons/labels — never `700+`, `-0.03em` display tracking), pill buttons (`9999px`), card radii (`20px–24px`).
   - Iconography: Use the pre-uploaded `icomoon` architectural/interior design icon library in [`assets/fonts/icomoon/style.css`](file:///c:/xampp/htdocs/ArchSaga/assets/fonts/icomoon/style.css) for functional UI, navigation, and architectural taxonomy controls.
   - Keep structured project briefs clean and text-focused without cluttered decorative UI icons.
   - Enforce optimized JPG imagery (`1200x650px` for banners).
   - Primary brand wordmark: [`archsaga.svg`](file:///c:/xampp/htdocs/ArchSaga/assets/images/archsaga.svg).

6. **Security & Compliance:**
   - Super Admin authentication always follows the 3-step sequence: Master Credentials → 6-digit Email OTP → 6-digit TOTP Authenticator 2FA, with immutable audit logging.
   - Never modify main application pages during documentation/foundation-only phases without explicit user approval.

7. **Windows Shell Verification:**
   - Use PowerShell `Select-String` instead of multi-file `rg` inside Windows verification commands so background tasks never hang waiting on completion.
