# ArchSaga — Visual & UI/UX Design System Guidelines (`DESIGN.md`)

**Aesthetic Philosophy:** *Minimalist Monochrome Spatial UI* inspired by museum architectural monographs, Swiss typographic grids, and tactile drafting tables. Every surface prioritizes photographic clarity, typographic hierarchy, and spatial calm over ornamental chrome.

---

## 1. Brand Identity & Logo

- **Primary Wordmark SVG:** [`archsaga.svg`](file:///c:/xampp/htdocs/ArchSaga/assets/images/archsaga.svg) (`viewBox="0 0 910.4 181"`).
- **Usage Rules:**
  - Render in Primary Ink (`#111111`) on light canvas/surface backgrounds (`#F4F5F7`, `#FFFFFF`), or pure white (`#FFFFFF`) when placed over dark obsidian surfaces (`#111111`).
  - Maintain clear-space around the wordmark equal to at least `0.5x` the cap height of the `A` glyph.
  - Never distort aspect ratio, apply drop shadows to the logo, or recolor individual letters.

---

## 2. Color Palette & Semantic Tokens

| Token Name | Hex / Value | Role & Usage |
| :--- | :--- | :--- |
| `--brand-primary` | `#E96E28` | Primary brand color (Architectural Terracotta): primary CTAs, active tabs, focus accents, map pins |
| `--brand-primary-hover` | `#D25C19` | Primary brand hover/pressed state |
| `--brand-primary-soft` | `rgba(233, 110, 40, 0.12)` | Soft brand tint for active tags, badges, and subtle highlights |
| `--bg-canvas` | `#F4F5F7` | Global page background canvas (warm architectural alabaster-gray) |
| `--bg-surface` | `#FFFFFF` | Elevated cards, drawers, modals, and floating search docks |
| `--bg-subtle` | `#ECEEF2` | Secondary container fills, inactive pill backgrounds, hover washes |
| `--ink-primary` | `#111111` | Primary headings, monochrome ink buttons, dark contrast surfaces, logo ink |
| `--ink-secondary` | `#6E7179` | Body copy, studio descriptions, specification values |
| `--ink-muted` | `#9FA3AD` | Micro-labels, timestamps, metadata captions, placeholder text |
| `--border-subtle` | `#E5E7EB` | Hairline card borders, table dividers, form input outlines |
| `--border-strong` | `#D1D5DB` | Hover outlines, secondary button borders |
| `--accent-spatial` | `#2563EB` | Secondary spatial/blueprint indicator, info badges, selected map states |
| `--accent-verified` | `#10B981` | Statutory license verified badges (`COA`, `RIBA`, `AIA`), success states |
| `--accent-warning` | `#F59E0B` | Pending verification, cautionary SLA alerts, featured spotlight highlights |
| `--accent-danger` | `#EF4444` | Suspended studio status, validation errors, destructive confirmations |

### Contrast & Restraint Rules
- Avoid decorative gradients, neon glows, or multi-hue card backgrounds.
- Pair Primary Brand `#E96E28` cleanly against `#FFFFFF`, `#F4F5F7`, and `#111111` surfaces; reserve semantic accents (`#2563EB`, `#10B981`, `#F59E0B`, `#EF4444`) strictly for status communication and interactive feedback.

---

## 3. Typography, Iconography & Spatial Geometry

### Font Stack & Icon Library
- **Primary Typeface:** `'Satoshi', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` loaded via [`assets/fonts/fonts.css`](file:///c:/xampp/htdocs/ArchSaga/assets/fonts/fonts.css) (weights `400`, `500`, `600` max — never use `700+` or `bold`).
- **Pre-Uploaded Icon Font Library:** `icomoon` loaded via [`assets/fonts/icomoon/style.css`](file:///c:/xampp/htdocs/ArchSaga/assets/fonts/icomoon/style.css) (e.g., `.icon-pencil-ruler-solid`, `.icon-bezier-curve-solid`, `.icon-paint-roller-solid`, `.icon-couch-solid`, `.icon-bed-solid`, `.icon-home-solid`, `.icon-crop-alt-solid`, `.icon-global`, `.icon-map-marker-solid`, `.icon-leaf-solid`).
- **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums` to fees, currency conversions, map callout counts (`06 | India`), KPI metrics, and 6-digit OTP/2FA inputs.

### Type Scale
| Level | Size / Line-Height | Weight | Letter-Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Display Hero | `clamp(2.25rem, 4.5vw, 3.75rem)` / `1.05` | `500` | `-0.03em` | Hero titles, editorial mastheads (`400`–`500`) |
| Section Title (H2) | `1.75rem`–`2.25rem` / `1.15` | `500` | `-0.03em` | Module headers, page titles (`400`–`500`) |
| Card Title (H3) | `1.125rem`–`1.35rem` / `1.25` | `400`–`500` | `-0.02em` | Studio names, article headlines |
| Body Primary | `0.95rem`–`1rem` / `1.6` | `400` | `-0.005em` | Editorial copy, studio bios |
| Emphasis / Labels / CTAs | `0.75rem`–`0.95rem` / `1.2` | `500`–`600` max | `+0.04em` (uppercase) or `0` | Spec keys, badges, buttons, KPIs, `strong` (`600` ceiling) |

### Shape, Radius & Elevation
- **Pills, Buttons & Filter Chips:** `border-radius: 9999px` (full pill geometry).
- **Elevated Cards & Containers:** `border-radius: 20px` to `24px`.
- **Form Inputs & OTP Digits:** `border-radius: 12px` to `14px` (search dock inputs inside floating pill dock inherit pill containment).
- **Elevation Shadows:**
  - `--shadow-card`: `0 4px 16px rgba(17, 17, 17, 0.05)`
  - `--shadow-elevated`: `0 12px 32px rgba(17, 17, 17, 0.08)`
  - `--shadow-floating`: `0 20px 48px rgba(17, 17, 17, 0.12)`

---

## 4. Formatting, Briefs & Media Rules

1. **Clean, Text-Focused Briefs:**
   - Structured project briefs, inquiry specification summaries, and fee breakdowns MUST remain clean and text-focused (`Label` + `Value` grid rows) without cluttered decorative UI icons next to every attribute.
   - Reserve pre-uploaded `icomoon` icons (and optional Lucide icons) strictly for functional navigation, architectural typology markers, primary actions (close, search, filter, copy, map pin), and statutory verification marks.
2. **Imagery & Aspect Ratio Standards:**
   - Use optimized JPG imagery across photography slots.
   - **Editorial & Featured Banners:** Enforce `1200x650px` (`~1.85:1`) dimensions and matching container aspect ratios with `object-fit: cover`.
   - **Studio Portfolio Cards:** `16:10` or `4:3` clean frameless photography with subtle carousel pagination dots overlaid in the bottom-center pill.
3. **Interactive States & Accessibility:**
   - Modals must use native `<dialog>` with `closedby="any"` (plus JS fallback) and `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`.
   - Toast notifications must use `popover="manual"` inside a named `role="region"` container and respect `prefers-reduced-motion`.
   - Toggle controls must use accessible `<input type="checkbox" switch>` semantics with clear `:focus-visible` outlines (`3px solid #2563EB`).

---

## 5. Map, 3D Globe & Spatial Carousel Rules

### Monochrome Leaflet Map Styling
All Leaflet map instances must use keyless OpenStreetMap tiles styled into monochrome architectural relief via CSS:

```css
.leaflet-tile-pane {
  filter: grayscale(100%) brightness(105%) contrast(90%);
}
```
- **Floating Map Fee Pills:** White (`#FFFFFF`) pill markers (`border-radius: 9999px`, `--shadow-card`, `1px solid #E5E7EB`) displaying normalized fee + city (e.g., `₹145/sq.ft • Ahmedabad`). Active or hovered pins transition to Primary Brand `#E96E28` or `#111111` with white text.

### D3.js Orthographic 3D Globe
- Ocean fill in soft `#F4F5F7` / `#FFFFFF` tonal contrast; landmasses in subtle `#E5E7EB` with `#D1D5DB` graticules and `#111111` / `#2563EB` active country fills.
- Country callout pills use tabular two-digit counts paired with a vertical divider: `06 | India`, `14 | USA`, `08 | UK`.

### CSS 3D Concave Room Cutaway Carousel
- Uses hardware-accelerated CSS `perspective`, `transform-style: preserve-3d`, and smooth cubic-bezier transitions (`cubic-bezier(0.22, 1, 0.36, 1)`).
- Material hotspots render as minimal numbered or pulsing `#E96E28` / `#2563EB` nodes that open clean text-focused material specification cards.
