# Build Brief: Shree Kolape — Developer Portfolio ("Live Blueprint")

This is the source of truth for the site as it is built: blueprint-blue paper, crisp white lines, giant
type, and one motif repeated everywhere, wireframe → live. Use it for any change. **Don't redesign,
re-plan or add sections**; if something is unclear or missing, ask instead of inventing it.

All copy lives in the `/content` data files (never hard-coded in components). Open content items are
listed in `CONTENT_TODO.md`. Section numbers below are kept from the design brief, so cross-references
like "section 4" or "7.5" still match.

---

## 0. Hard rules

1. **Commits:** follow the commit rules in `CLAUDE.md`. Commit only as the repo's configured Git user, with no `Co-Authored-By` trailer, no "Generated with Claude Code" line, no session links and no mention of Claude or Anthropic anywhere in commits or code comments.
2. **Never invent content:** no fake metrics, testimonials, clients, URLs or outcomes. All copy lives in `/content` data files.
3. **Accuracy wording stays:** "worked on" and "contributed to" are never upgraded. The Swamini note and the Christ TCEA labelling stay exactly as they are.
4. **Content must never depend on animation:** if JavaScript, WebGL or an animation fails, every word is still visible and readable.
5. **Ask before adding any dependency** not listed in section 2.

---

## 1. Concept

**Big idea: "Brief → Live."** Every one of Shree's demo sites has a signature idea that belongs to its subject: KOVA's altitude descent, TVACHA's skin-depth gauge, TannaBanna's cloth. Shree's subject is **turning a business brief into a live website**, so the whole portfolio is a **living blueprint**. Things start as drafting lines on blue paper and **go live** in glass, chrome and colour as you interact.

**Feel:** sharp, precise and quietly futuristic, like an architect's drawing set that switches on. It's confident and premium, never gimmicky, never a game. One hero object, giant type, and one motif repeated everywhere: **wireframe → live**.

**Positioning line (hero):** *I build websites, and the systems behind them, for real businesses.*

---

## 2. Tech stack

Keep the current stack: Next.js (App Router) + TypeScript + Tailwind CSS v4 (tokens as CSS variables) + GSAP + ScrollTrigger + Lenis + React Three Fiber + @react-three/drei + Howler (sound stays optional and off by default).

- **The Slab's glass:** drei's `MeshTransmissionMaterial`.
- **The ASCII intro:** a custom shader or post-processing pass. If you want to add the `postprocessing` package for this, ask first.
- **Fonts:** load all fonts with `next/font/google` as variable fonts with `display: "swap"`, Latin subset only, and `adjustFontFallback` so there's no layout shift when they load. Two exceptions, because no variable version exists: Instrument Serif (static 400 italic) and Kalam (static 300 and 400, with the Latin **and Devanagari** subsets for the preloader greetings).

---

## 4. Colour system: Live Blueprint

One committed look on every page: **blueprint blue paper with crisp white lines**. It's neither a dark theme nor a light theme. Set `color-scheme: dark` on the root so native controls match.

| Token | Value | Use |
|---|---|---|
| `--paper` | `#0A2A8F` | Main page background (deep cyanotype blue) |
| `--paper-deep` | `#061A5C` | Radial falloff toward edges, footer, deeper panels |
| `--ink` | `#F4F7FF` | Main text and primary lines |
| `--muted` | `#A9B8F0` | Secondary text and annotations |
| `--line` | `rgba(244,247,255,0.12)` | Hairlines and dividers |
| `--line-strong` | `rgba(244,247,255,0.55)` | Wireframe strokes and dimension lines |
| `--neon` | `#5CF2FF` | Anything **being drawn right now**: active strokes, focus rings, progress |
| `--lab` | `#07080F` | The Lab section only |
| `--holo` ("chrome ice") | `linear-gradient(100deg, #F4F7FF 0%, #BFF7FF 28%, #7DF9FF 46%, #E1D6FF 64%, #F4F7FF 82%, #F4F7FF 100%)`, `background-size: 220% 100%` | The **"live"** layer only |
| `--markup` | `#FF7A59` | Handwritten markup notes only (section 5.6) |

**Blueprint grid:** a fixed background grid on every page, kept faint: 1 px minor lines every 32 px at `rgba(244,247,255,0.035)` and major lines at `rgba(244,247,255,0.07)`. **The major lines are the layout's column edges** (see grid discipline below), not a fixed 160 px spacing. A radial mask fades the grid to about 25% strength behind the main text column, so it frames the content instead of competing with it. It drifts very slightly (about 2 px) with the cursor for depth. Add a subtle paper grain (an SVG noise data URI at about 4% opacity) so the blue doesn't look flat. Cards and panels drop their borders (or use `--line` only) so they never double up with grid lines.

**Grid discipline (hard rule):**
- **Columns:** desktop 12 columns with 24 px gutters and a max content width of 1440 px; tablet 8 columns; mobile 4 columns.
- **Registration marks:** small `+` marks, at half opacity, sit where major lines meet section boundaries.
- **Alignment:** every element aligns to the columns: text blocks, cards, images, carousels, chips and the title block. No arbitrary widths or offsets. Asymmetric layouts are welcome, but they must be asymmetric *on the grid*.
- **Containment:** at 1280 px and wider, nothing extends past the content edges or the viewport (the Sheet Stack, the service index, the footer).
- **Check mode:** a dev-only `?grid=1` query param highlights the columns, so alignment can be checked.

**The chrome-ice rule:** `--holo` appears **only** on the hero's accent words, the footer CTA's "*live*", LIVE status chips (their dot) and the Lens ring (plus the cursor's label pill, which stays as it was). Nowhere else: other accent words are Instrument Serif Italic in the headline's own colour, buttons fill with `--ink` on hover, stamps are ink on paper, and the Slab's highlight is plain white. The gradient is at `background-size: 220% 100%`, with its sheen sliding slowly across (a `background-position` animation, about 7 s, ease-in-out, infinite), static under reduced motion. On text, it's clipped to the letters with a soft glow (`filter: drop-shadow(0 0 18px rgba(125,249,255,0.35))`).

**The markup rule:** `--markup` (a warm coral) is used **only** for the handwritten markup notes and their arrows. It's the one warm colour on the sheet, like a reviewer's red pen.

**Contrast:** all text meets WCAG AA on `--paper` and `--paper-deep`. Check `--muted` and `--markup` at small sizes and darken the backing panel if needed.

**Restraint:** calm and premium. One strong interaction per section, and exactly three handwritten notes on the whole site. If a section feels busy, remove an effect.

**Space:** every section has `padding-block: clamp(7rem, 12vw, 12rem)`, and content breathes inside it too.

---

## 5. Typography system (the priority of this design)

Typography is the main visual material of this site, and it must look like the work of a professional type-led studio. Precision matters more than decoration.

### 5.1 Families and roles

| Role | Family | Settings |
|---|---|---|
| **Display** | **Syne** (variable, 400–800) | Weight 800 for the hero and page titles (uppercase), 700 for mixed-case headings. |
| **Accent** | **Instrument Serif** *Italic* | One or two emotional words per headline, never a full sentence |
| **Body** | **Inter Tight** (variable) | 400 for body, 500 for UI and emphasis, 600 for small headings |
| **Annotation** | **JetBrains Mono** | 400 to 500, uppercase, for blueprint labels, data, dates and tags |
| **Markup** | **Kalam** (static 300 and 400, Latin + Devanagari) | **Only** for handwritten markup notes (400, in `--markup`) and the preloader greetings (300, in `--ink`). Never for headings, body, UI or labels. |

### 5.2 Type scale (fluid, single source of truth in the tokens)

| Token | Size | Line-height | Tracking | Use |
|---|---|---|---|---|
| `--t-hero` | `clamp(3.5rem, 13vw, 12.5rem)` | 0.84 | -0.045em | Hero name |
| `--t-display` | `clamp(2.75rem, 8vw, 7rem)` | 0.9 | -0.035em | Footer CTA, "Next concept", large numerals |
| `--t-h2` | `clamp(1.875rem, 4vw, 3.5rem)` | 1.0 | -0.025em | Section headings, statements |
| `--t-h3` | `clamp(1.375rem, 2.2vw, 2rem)` | 1.15 | -0.015em | Row titles, card titles |
| `--t-lead` | `clamp(1.125rem, 1.6vw, 1.5rem)` | 1.4 | -0.01em | Intros, hero line |
| `--t-body` | `1.0625rem` | 1.65 | 0 | Body text |
| `--t-small` | `0.9375rem` | 1.55 | 0 | Secondary text |
| `--t-mono` | `0.75rem` | 1.4 | +0.1em | Annotations, labels, tags |
| `--t-markup` | `clamp(1rem, 1.6vw, 1.375rem)` | 1.25 | 0 | Handwritten markup notes |

### 5.3 Rules
- **Giant display type** is only for the hero, page titles (Work, Lab, About, Contact, case studies, concepts) and the footer CTA. Every other section heading is a mono label (`SELECTED WORK · 04 PROJECTS`) with a calm mixed-case heading in Syne 700 at `--t-h2` under it (one `SectionHead` component).
- **Measure:** body text max 62ch, leads max 36ch, display lines set deliberately with manual line breaks where needed. All headings use `text-wrap: balance`, and paragraphs use `text-wrap: pretty`.
- **Accent words:** in headlines, mark one or two key words in Instrument Serif Italic at the same size (chrome ice only where section 4 allows it), and nudge their baseline so they sit optically level with Syne. Examples: "I build websites, and the *systems* behind them, for *real* businesses." · "Let's build it *live*." Store the markup in content data as `*word*` and render it with one shared component.
- **Annotation style:** mono labels read like drawing annotations, for example `FIG. 01 — THE SLAB`, `W 1440 · H 900 · LIVE`, `SHEET 02 / WORK`, `PUNE 18.5204° N`. They often sit beside thin **dimension lines** (a hairline with end ticks) that measure the element they label.
- **Numerals:** `font-variant-numeric: tabular-nums` for all times, dates, counts and row numbers.
- **Details:** real typographic quotes and apostrophes, en dashes for ranges (Feb–Mar 2026), non-breaking spaces between numbers and units, `hanging-punctuation: first` where supported, no orphans in headlines, and no faux bold or faux italic.
- **Hierarchy:** never more than three sizes in one view besides mono labels. Use space and weight before size.

### 5.4 Motion typography (the signature type moves)
1. **Assemble:** the hero name splits into characters that slide in from scattered x offsets behind masks and lock into place, about 1.1 s with a strong ease-out, staggered from the centre outward. It's built from real text (an `aria-label` holds the full name), and the resting state is fully legible.
2. **Line reveal:** page titles reveal line by line from a mask (`yPercent` 100 → 0), triggered once on scroll.
3. **Outline → fill:** the footer CTA "Let's build it *live*." starts as a 1 px outline (`-webkit-text-stroke` in `--ink`, transparent fill) and fills solid as it enters, a direct echo of wireframe → live.
4. **Tracking breath:** big display titles tighten very slightly (letter-spacing -0.02em → -0.045em) as they scroll to the centre of the screen.
5. **Scramble:** mono annotations decode through random glyphs into their final text when they enter (about 400 ms), like a terminal.
6. **Blur to sharp:** intro paragraphs, the About intro and section headings reveal word by word from blurred to sharp as they scroll into view (`filter: blur(10px)` → 0, opacity 0.3 → 1, about 40 ms stagger per word). Don't stack it with the masked line reveal on the same element; pick one per element.

All of these turn off under `prefers-reduced-motion`, showing the final state instantly, and the text is fully readable at rest without JavaScript.

### 5.5 Type specimen route
Create a dev-only route `/dev/type` (returns `notFound()` outside development, excluded from the sitemap and robots) that shows every token, family, the full scale, the accent-word treatment, annotations with dimension lines, and each motion-type effect with a replay button. I'll use it to approve the typography in Phase 1.

### 5.6 Handwritten markup note
Exactly **one** on the whole site: "← that's me" (About photo, 8.3), in Kalam 400, in `--markup`, rotated about -3°, at `--t-markup`, like a reviewer marking up the drawing. Its text lives in `/content/notes.ts`. Its hand-drawn SVG arrow (stroke `--markup`, 1.5 px, round caps) is computed from the note's and target's bounding boxes (`targetRef`), so the head always ends near the target's nearest edge, measured again on resize. It draws itself once on entering; without motion it's simply drawn.

---

## 6. Global experience

### 6.0 One drawing set
Every page is a different drawing from the same architectural drawing set. They share one system (grid, type, chips, title block), but each has its own layout language:

| Page | Drawing type | Sheet |
|---|---|---|
| Home | Cover sheet | 01 |
| Work | Index of drawings | 02 |
| Case study | Detail drawing | 02.1, 02.2 … (in project order) |
| Lab | Concept sites | 03 |
| Concept page | Concept sheet | 03.1 KOVA, 03.2 TVACHA, 03.3 TannaBanna |
| About | Engineer's profile | 04 |
| Contact | Work order | 05 |

Every page opens with a **giant page title set edge to edge** across the content width, with a mono sheet label above it (`SHEET 02 / WORK`). The page transition briefly shows the destination's sheet number and name in giant Syne, and the footer title block shows the current sheet. Nav labels stay plain: Work, Lab, About, Contact.

### 6.1 Navigation
- **Left:** "Shree Kolape" in Syne 700.
- **Right:** Work, Lab, About, Contact, and the sound toggle, in Inter Tight 500, each with a mono index (`01` to `04`) because they're a real sequence in the site.
- **Hover:** the link draws a neon underline from left to right.
- **Scroll:** the bar gets a `--paper-deep` background with a hairline bottom border after scrolling.
- **Mobile:** a full-screen overlay with giant Syne links assembling in with the char animation.

### 6.2 Cursor (desktop only)
- A **drafting crosshair:** two thin hairlines and a small centre ring, with live mono coordinates (`X 0842 · Y 0316`) trailing it.
- **Size:** about 30% smaller than first built (ring, dot, crosshair and coordinate text).
- **Context labels:** "View" on projects, "Open ↗" on external links, "Say hi" on contact CTAs, and "View" on Lab cards. The ring grows into a small chrome-ice pill holding the label.
- **Magnetic effect** on primary buttons.
- Hidden on touch devices and under reduced motion. The native cursor is restored there.

### 6.3 Preloader: shutters (first visit per session)
1. **Greeting:** "Hello" → "नमस्ते" → "नमस्कार" in Kalam 300 (about 350 ms each, crossfading), centred, in `--ink`. Skipped under reduced motion. The greetings live in content data.
2. **Count:** the 0–100 counter (tied to real loading, especially the Slab) and the live Pune date and time (existing logic, in mono) count up. Keep the line *"Loading pixels. Please don't refresh, they're shy."*
3. **Shutters:** the blueprint grid's columns slide apart like shutters (alternating up and down, staggered) to reveal the hero, and the hero name assembles.

The whole sequence stays under about 2.8 s on a first visit, and it's skipped on later visits in the same session.

### 6.4 Location pill
A small pill in the header (or the hero's corner) reading **"Based in Pune, IN · {HH:MM}"**, with live Pune time from the existing Pune-time logic and a 16 px wireframe globe icon (SVG or CSS) rotating slowly. The globe is still under reduced motion.

### 6.5 Page transitions
**Keep the existing transition mechanics exactly:** cover, then `router.push`, wait for the route to mount, then reveal, plus prefetching, guards, back/forward handling, the 3 s fallback and reduced motion. Only restyle them:
- **Cover:** neon grid lines draw across the screen (about 200 ms), then a `--paper-deep` panel wipes over them (about 200 ms), with the destination's **sheet number and name** in giant Syne briefly visible (for example `02 WORK`).
- **Reveal:** the panel wipes away in the same direction.

### 6.6 Footer (every page): a title block
A `--paper-deep` panel with a 1 px `--line-strong` top border; inside it the blueprint grid runs at half strength. One vertical rhythm between all bands: `clamp(3.5rem, 7vw, 6rem)`.
1. **Top band:** columns 1–7: "Let's build it *live*." at about 85% of `--t-display` (outline → fill, chrome ice on "*live*"), a standard-size **Start a brief** primary button (about 52 px tall) and the status line in `--muted`. Columns 9–12: a ruled info table with `+` corner marks: `EMAIL` (the word "Email", mailto, with a copy button), `AVAILABILITY` ("● Open for freelance"), `LOCAL TIME` ("Pune · {HH:MM}", live), `ELSEWHERE` (GitHub · LinkedIn), `RÉSUMÉ` ("Download PDF ↓").
2. **Wordmark:** the mono line `Designed & built by` at the left edge, "SHREE KOLAPE" in Syne 800 under it (one line, its ink exactly on the content edges; below 640 px, SHREE above KOLAPE at one size, KOLAPE spanning the width), then `Debugged at unreasonable hours.` at the right edge. Solid: a vertical gradient from `--ink` to about 35% `--ink` mixed into `--paper-deep`. It fades up once (about 800 ms).
3. **Base row:** a hairline, then `© {year} · SHEET {n} · REV {build date} · LIVE` on the left and a "Back to top ↑" button on the right (smooth; instant under reduced motion). The whole footer is visible at the end of every page.

Below 768 px it's one column: CTA, info table, wordmark, base row.

### 6.7 Chips (one component)
A single `Chip` component is used for **every** small button, tag, status and label link: a `--paper-deep` pill with a 1 px `--line` border, a 6 px **neon dot** on the left, and mono uppercase text at `--t-mono`.
- **Variants:**
  - `link`: on hover, the dot pulses, the border turns `--neon` and the text scrambles briefly.
  - `status`: the dot is static. LIVE status uses a chrome-ice dot; "coming soon" dots are muted.
  - `tag`: no dot.
- **Use it for:** `● VIEW CASE`, `● LIVE DEMO`, `● START A BRIEF`, `● RÉSUMÉ (PDF)`, stack tags, filter toggles, status badges, "Coming soon", `● VIEW CONCEPT`, `Mobile-ready` and "Live demo launching soon".
- **Primary CTAs** (Start a brief, Send brief) stay larger magnetic buttons but share the same dot and type style.

---

## 7. Home page

### 7.1 Hero: "The Slab"
- **Object:** a single floating **browser window slab**, a rounded rectangle (about 16:10) with a thin frame, a minimal browser bar (three dots and a mono URL `shree.dev/live`) and a glass body.
- **Material:** `MeshTransmissionMaterial` with low roughness, a little chromatic aberration, gentle anisotropy, and a soft white highlight sliding across it as it moves. Use soft environment lighting so it reads as glass and chrome against the blue.
- **Load sequence (about 2 s, after the preloader):**
  1. **ASCII:** the slab first appears as monospaced code glyphs in `--neon` and `--ink`.
  2. **Wireframe:** the glyphs resolve into crisp white edge lines.
  3. **Live:** the surfaces fill into glass, and the sheen sweeps across once.
- **Mouse:** the slab tilts gently toward the cursor (max about 8°) with eased follow, and the sheen moves with it.
- **Layout:** the giant name **SHREE / KOLAPE** sits behind the slab and is visibly **refracted and warped through the glass**. Below the name sits the hero line (the positioning line with its accent words) in `--t-lead`.
- **Annotations:** `FIG. 01 — THE SLAB`, plus a dimension line measuring the slab's width labelled `W 1440`.
- **Idle cycling:** while the hero is in view and the user hasn't scrolled, the Slab's face cycles KOVA → TVACHA → TannaBanna (their Lab hero screenshots) → VIVIN → MittiNav → Christ TCEA → Swamini Foods (their covers), about 3.5 s each, with a short scanline transition, each image covering the face top-aligned, all seven preloaded. The order lives in `/content/home.ts`. A mono caption under the Slab shows what's on it: `NOW SHOWING — KOVA · CONCEPT`, or `NOW SHOWING — VIVIN` for client work. When scrolling starts, The Build takes over the Slab.
- **Scroll hint:** `SCROLL TO BRIEF ↓` in mono.
- **Performance:** render the canvas only while the hero or The Build is in view. Lazy-load the canvas after first paint, cap DPR at 1.5, and use one transmission object only.

### 7.2 Annotated statement
Directly after the hero: one calm typographic block in Syne 700 at `--t-h2`, left-aligned and mixed case, with small mono labels inline (`--t-mono`, `--muted`), each aligned to the cap height of the words after it:

`ROLE` Web developer `BUILDS` Websites & the *systems* behind them `FOR` *real* businesses `BASED IN` Pune, India

The lines reveal on scroll with the masked line reveal. It's stored in content data as label/value pairs and shown on `/dev/type`.

### 7.3 Intro
Removed from home. Its copy stays in `/content/home.ts` for reuse.

### 7.4 The Build (signature scroll)
- The Slab moves from the hero into a **pinned stage**. Next to it, a vertical **progress rail** (like KOVA's altimeter) labelled `01 BRIEF · 02 WIREFRAME · 03 BUILD · 04 LIVE`. These are numbered because it's a real process. A neon marker travels down the rail as you scroll.
- **On the slab's face:**
  1. **Brief:** three or four "sticky note" cards drop onto the face with short client needs, for example "2,000+ products", "Bulk Excel updates", "PDF catalogues", "Works on phones". These are VIVIN's real needs, taken from its case study.
  2. **Wireframe:** white strokes draw a page layout line by line (SVG `stroke-dashoffset`).
  3. **Build:** blocks fill with flat colour and type while a mono code ticker scrolls along the side of the slab.
  4. **Live:** a scanline wipes down, revealing the real VIVIN screenshot (`/projects/vivin/cover.webp`). A `LIVE` stamp lands, and a link reads "See the VIVIN case study →".
- **Beside each stage:** one short line of copy from Shree's "How I work" points, adapted to the stage. Reuse the existing How I work content; don't invent new claims.
- **Reduced motion and mobile:** four stacked static panels showing each stage, with no pinning.
- **Heading:** label `THE BUILD · 04 STAGES`, then "From brief to live".

### 7.5 Selected Work: "Sheet Stack"
- **Header:** `SELECTED WORK · 04 PROJECTS`, "Client projects I've worked on".
- **Sheets:** VIVIN, MittiNav, Christ TCEA, Swamini Foods, each a full-width drawing sheet (`--paper-deep`, 1 px `--line`, 16 px radius, `+` corner marks, about `min(78vh, 760px)` tall). Columns 1–7: the cover in a browser frame (three dots and the `liveUrl` hostname). Columns 8–12: `SHEET 02.x` with a large outlined numeral beside it, the title at `--t-h2`, the category, the blurb (`homeBlurb` for VIVIN, `oneLiner` otherwise), the status chip and `● VIEW CASE`.
- **Stack:** each sheet is sticky 14 px lower than the one before, so their edges pile up. As the next slides over, the one underneath scales to 0.92 and dims to about 55% brightness, scrubbed (one custom ease, `sheet`); the last one doesn't scale. Phones: screenshot above text, 0.95 scale only. Reduced motion: a plain list.
- **Zoom-open:** clicking a sheet grows a clone of its screenshot over the screen while the page fades to `--paper`, navigates under it (the `TransitionProvider`'s shared-element variant, no grid lines), settles onto the case study's hero and fades out (about 900 ms; 600 ms on phones). The hero skips its wireframe wipe on that arrival. Reduced motion, failures and back navigation use the normal transition.
- **Link:** a `● SEE ALL WORK` chip below.

### 7.6 The Lab (home section)
- **Section:** a full-bleed section in `--lab` with the heading "The Lab" and the line *"Concept sites I design and build to show what's possible for different industries."*
- **Cards:** three, each linking to its concept page: the real video loop (`<video muted loop playsinline preload="none" poster>`, playing only while in view, poster only under reduced motion), industry, name, idea line, a `● VIEW CONCEPT` chip and a `Mobile-ready` tag. A `● ALL CONCEPTS` chip under the section links to `/lab`.
- **Hover:** **floods the whole section** with that demo's palette (about 500 ms):
  - **KOVA:** `#0F0B09`, `#F3E7D9`, `#FF6A2B`
  - **TVACHA:** `#FAF8F5`, `#12343B`, `#D98C8C`
  - **TannaBanna:** Tanna (near-black `#1A1310`, zari gold `#C9A227`, silk red `#B3241F`), then after about 1.2 s a cross-fade to Banna (acid lime `#D6FF3A`, denim navy `#22305E`, hot pink `#FF3EA5`)

### 7.7 Things I can build for you: the service index
- **Header:** `THINGS I CAN BUILD · 10 TYPES`, "Things I can build for *you*" (the accent in plain ink, no chrome ice).
- **Desktop (≥ 1024 px):** the list in columns 1–7, a sticky preview in columns 8–12, vertically centred. Each row: mono number, the title in Syne 600 at `--t-h3` with its one-line description at `--t-small` in `--muted`, and a tag chip on rows with proof (`CONCEPT` for Cafés, Clinics and Online Stores; `CLIENT` for Dashboards, B2B Catalogues and NGOs; `COMING SOON` on AI Agents). Hairlines between rows.
- **Active row** (the first by default, then hovered or focused): its hairlines turn `--line-strong`, a 2 px `--neon` tick on its left, its number turns `--ink`, its title shifts 8 px, its designated word (stored in content) switches to Instrument Serif Italic, and its proof link fades in.
- **Preview:** the same browser frame, `+` corner marks, caption `FIG. 01 — Cafés & Restaurants · KOVA (concept)` (or `· concept mockup`, `· coming soon`). Images: KOVA, TVACHA and TannaBanna heroes for the concept rows, VIVIN and MittiNav covers for the client rows, the concept mockups for Magazines, Startups, Real Estate and AI Agents. Changing rows cross-fades (300 ms).
- **Below 1024 px:** an accordion, one row open at a time, all closed at first; rows are buttons with `aria-expanded`, and an open row shows its image, description and proof. Without JavaScript every row is open.
- **Copy:** unchanged. AI Agents is last, dimmed, with no link.

### 7.8 Tools
The stack strip is removed from home; the tools are listed on About under Skills.

---

## 8. Other pages

### 8.1 Work (`/work`): "Index of Drawings"
Client projects only; concepts live in the Lab (8.6).
1. **Header:** "WORK" set edge to edge, with the sheet label `SHEET 02 / WORK` and the subtitle `INDEX OF DRAWINGS · 5 PROJECTS` (the count comes from data).
2. **Filters as CAD layers:** a small floating **Layers** panel (top-right, sticky while the list is in view), styled like design software, with an eye icon and checkbox for each layer: `All`, `Client`, `E-commerce`.
   - Toggling a layer fades non-matching rows to 15% and collapses them with an animated reflow.
   - It shows the visible count (`3 OF 5 SHOWN`).
   - The panel is keyboard accessible.
3. **The drawing register (the list):** each project is one row laid out like an architect's sheet list, aligned to the grid columns.
   - Columns: `SHEET 02.1` · project title (`--t-h3`, Syne) · category · stack tags (chips) · status chip (`● LIVE`, `● LAUNCHED`, `● DELIVERED`).
   - Hairline rules between rows. On hover, the rule draws across in `--neon`.
4. **Hover preview with the Lens:** hovering a row shows a floating preview card (about 420 px, following the cursor with easing) showing the project's wireframe. Inside it, the circular glass **Lens** (chrome-ice ring, slight refraction at its edge) reveals the live colour screenshot where the cursor sits. Clicking opens the case study.
   - **Touch:** tapping a row expands an inline preview with a "Show live" chip.
   - **Reduced motion:** a static thumbnail per row.
5. **Being Relevant** keeps its typographic cover in the preview.

### 8.2 Case studies (`/work/[slug]`): "Detail Drawing"
1. **Header:** the project title set huge, the sheet label `SHEET 02.1 / VIVIN`, and the status chip.
2. **Hero drawing:** the cover screenshot inside a drawing frame with `+` registration marks at its corners and a dimension line along the top (`W 1600 · H 900`). It renders first as a wireframe, then **goes live** with the scanline wipe.
3. **Title block:** client type, role, stack, status and links in a bordered mono grid, like the corner of a real drawing. It includes the existing "Source code: private (client project)" line and the live-site chip where a link exists.
4. **Callouts on the drawing (signature):**
   - For projects with engineering challenges (VIVIN), numbered circle callouts (①②③) sit **on the hero screenshot**, with thin leader lines pointing at sensible areas: ① the product catalogue area, ② the catalogue PDF control, ③ the page footer, standing for deployment.
   - Callout positions are stored in content data as percentages.
   - Hovering a callout highlights its challenge block below, and clicking smooth-scrolls to it. Hovering a challenge block highlights its callout.
   - Projects without challenges get no callouts.
5. **Overview and The brief:** existing copy, with the blur-to-sharp reveal.
6. **"What I worked on" as a specification schedule:** a proper table with columns `ITEM` (01, 02…), `AREA` (Storefront, Admin…), `DESCRIPTION` and `STATUS` (Shipped chip). Mono header row, hairline rows and tabular numbers. On mobile, it stacks into cards.
7. **Engineering challenges:** each one has a large Syne numeral matching its callout, plus "Challenge" and "Approach" sub-blocks (existing copy).
8. **What it taught me:** existing copy.
9. **Gallery as elevations:** full-width framed images with mono captions (`FIG. 03 — Category-first browsing`) and `+` corner marks.
10. **Outcome:** existing copy, with a large approval stamp (ink on paper) that lands (rotated about -6°): **LIVE** when the status is Live, or **LAUNCHED** or **DELIVERED** to match the status.
11. **Next project:** "Continue to Sheet 02.2 →" at `--t-h2`, with the next project's wireframe peeking in from the bottom. Hovering takes it live.

### 8.3 About (`/about`): "Engineer's Profile"
1. **Header:** "About" edge to edge, then an **annotated statement block** (the same component as the home one), with the location pill and its live time:

   `NAME` Shree Kolape `STUDYING` Computer Engineering, SPPU `WORKING ON` Live client websites `BASED IN` Pune, India

2. **Site photo:** a photo slot styled as a "site photo" pinned to the drawing: a slightly rotated (about 2°) print with a white border, two strips of translucent tape and the Kalam markup "← that's me".
   - **For now, a designed placeholder, not a stock photo of a real person:** a blueprint-style line-drawn portrait silhouette (head and shoulders, glasses, hoodie) in `--line-strong` on `--paper-deep`, with a small `PHOTO COMING SOON` chip.
   - The image path and alt text live in content data (`photo: { src: null, alt: "…" }`). When `src` is set, the real photo replaces the silhouette with the same frame and tape.
3. **Intro copy:** the existing About intro, set editorially across the grid (lead paragraph in `--t-lead`, the rest in `--t-body`), with the blur-to-sharp reveal.
4. **Experience (signature):** the section **pins** for about 150% of the viewport height while a single `--neon` line draws, its drawn length **exactly** the scroll progress. Each node, date and label stays at 0.15 opacity until the line reaches it. The line passes through dated points (each a node with a mono date and a short label):
   - B.E. Computer Engineering · Savitribai Phule Pune University · graduating 2027
   - Being Relevant · Web Development & UI/UX Intern · Feb–Mar 2026
   - Thavare · Website Development & Maintenance · Jun 2026–Present
   - Freelance · Websites, web apps & stores · Now

   After "Now," the line makes **one loop** around a node labelled "Currently learning: AI engineering & system design", then continues to the content edge as a **dashed** line, because it's still being drawn. Hovering a node shows that entry's existing details (bullet points from the experience data). On mobile, under reduced motion and without JavaScript, it is a vertical static timeline, fully visible. Use only existing experience and education data; add no new facts.
5. **How I work as editorial rows:** four full-width rows separated by hairlines: a large outlined numeral (2 columns), the title at `--t-h3` (5 columns) and the one-line copy in `--muted` (5 columns). As a row enters, its hairline draws from the left and its numeral fills with `--ink` (about 600 ms). On hover the text shifts 8 px right and the hairline turns `--neon`.
6. **Skills as a drawing legend:** a bordered legend box titled `LEGEND`, explaining the three symbols (existing skills data, exactly):
   - **Solid filled tags = Used in projects** ("live")
   - **Outlined tags = Workflow & tools**
   - **Dashed wireframe tags = Currently learning** ("still being built"), with the AI engineering and Engineering foundations sub-groups
7. **Sign-off:** at the bottom, a signature line with a hairline, the label `DRAWN & APPROVED BY` and a signature that writes itself in when it scrolls into view.
   - **For now, the signature is "Shree Kolape" in Kalam**, revealed left to right with a clip-path animation.
   - It's built so an SVG signature path can replace it later (`signature: { svg: null }` in content data; when set, its `stroke-dashoffset` animates instead).
   - Next to it, a mono date and `SHEET 04`.
8. Footer as usual.

### 8.4 Contact (`/contact`): "Work Order"
1. **Header:** "Start a *brief*." edge to edge, with the sheet label `SHEET 05 / CONTACT` and the existing freelance subline.
2. **Two-column layout on the grid:**
   - **Left (7 columns): the brief form** as numbered drawing rows:
     - `01 NAME` (required)
     - `02 EMAIL` (required)
     - `03 PROJECT TYPE` (required): wireframe chips `Website · Web App · E-commerce · Something else`. The selected chip goes live (neon border and dot).
     - `04 TIMELINE` (**new, optional**): chips `ASAP · 1–2 months · Flexible`
     - `05 MESSAGE` (required): auto-growing textarea
     - **Send brief** (magnetic primary button)
   - **Right (5 columns, sticky): the live job sheet.** A ticket-style card with a `+`-marked frame and a mono header `WORK ORDER` that **fills in as the visitor types:**
     - `JOB No. SK-{DDMM}-{3 random digits}`, generated once per visit on the client
     - Today's date
     - Name, email, project type and timeline
     - The first ~80 characters of the message

     Empty fields show as faint dotted placeholder lines.
3. **On successful send:** a **RECEIVED** stamp (ink on paper) lands on the job sheet (rotated about -8°), and the sheet slides up slightly and settles. The existing success message shows, with the job number added: "Brief received. Your job number is SK-…". On error, the existing fallback message stays.
4. **Backend:**
   - Add the optional `timeline` field to client and server validation (allowed values only). The honeypot and rate limit stay as they are.
   - The Resend email body gets a `Timeline:` line and a `Job number:` line.
   - The subject becomes `New project enquiry from {name} · {job number}`.
5. **Side details** (below the job sheet on desktop, below the form on mobile):
   - The status line
   - **Pune time on a blueprint clock dial:** an SVG dial with concentric circles, 60 minute ticks, hour labels in mono and neon hands. It shows the live Asia/Kolkata time and stays static under reduced motion.
   - The `Email` word with its copy icon, plus GitHub and LinkedIn chips
   - The résumé chip `● RÉSUMÉ (PDF)` with a mono subtitle `DRAWING SET · 2 SHEETS`

### 8.5 404
Title: "Sheet not found." Show a blueprint drawing with a dimension line measuring nothing (`W 0 · H 0`). The cursor lens (chrome-ice ring) reveals a hidden **404** drawn on the sheet. Add a "Back to the drawing board →" button linking home.

### 8.6 The Lab (`/lab` and `/lab/[slug]`)
All data is in `/content/lab.ts`: `slug, name, industry, idea, intro, moments[], ownerTools[], gallery[], stack[], mobileReady, liveUrl, video, poster, accent, palettes[]`. Media is in `public/lab/`. When `liveUrl` is null the chip reads `● LIVE DEMO LAUNCHING SOON`; when set, `● OPEN LIVE DEMO ↗` (new tab).

**Index (`/lab`):** "Lab" edge to edge, `SHEET 03 / LAB`, an intro line, then three large concept cards with media on alternating sides (video loop, sheet and industry, name, idea, `Mobile-ready` and stack tags, `● VIEW CONCEPT`) and the same palette flood as home. A fourth, dimmed card, "Next in the Lab", shows a faint browser wireframe with `03.4` and "New concept in progress."

**Concept pages:** the blueprint base, with the demo's accent used lightly (chip dots, the idea line's underline, the active line). In order: hero (first word of the name as the page title, the rest under it, industry, idea, chips, and the video in a `+`-marked frame), The idea, Signature moments (alternating rows with `FIG. 0n` captions), For the owner (rows with `COMING SOON · PHASE n` chips, screenshots captioned as sample data), Gallery (an asymmetric grid on the columns), "Want one for your business?", and "Next concept →" (KOVA → TVACHA → TannaBanna → KOVA).

---

## 10. Performance, mobile and accessibility

- **Responsive notes (checked at 390, 768, 1024 and 1440):** no horizontal scroll; the mobile menu opens and closes; the location pill shows from 1024 px; the hero name and line never collide; the Sheet Stack, service accordion, stacked Build panels and vertical Experience line behave as specified; Contact is form, then job sheet, then details on small screens; tap targets are at least 44 px; the custom cursor only appears with a fine pointer.
- **Mobile (< 768 px) and low-power devices:** no WebGL. The Slab becomes a pre-rendered short muted video loop (WebM plus MP4, under 1.5 MB) or a still image, rendered from the real scene. The Build becomes stacked static panels. The Reel becomes a touch swipe with snap and a reduced bend, The Dial a horizontal swipe strip with a shallow arc, and the Work page's Lens preview an inline tap-to-expand preview with a "Show live" chip.
- **`prefers-reduced-motion`:** no smooth scroll, no char assembly, scramble, pinning or parallax. Show the Slab's final glass frame as a still, and keep transitions instant.
- **Accessibility:** semantic HTML, visible neon focus rings, keyboard-reachable everything (the Lens gets a keyboard toggle), labelled form fields, alt text from content data, `aria-hidden` on decorative canvases, tap targets of at least 44 px.
- **Targets on mobile Lighthouse:** Performance ≥ 85, Accessibility ≥ 95, SEO ≥ 95, CLS < 0.05.
- **Fonts:** variable fonts only, preloading the display, body and mono faces (mono sets the labels and chips above the fold; a late swap would rewrap them and shift the layout).
- **SEO:** keep the existing metadata, sitemap and robots. Regenerate the OG images in the new style (blue paper, giant Syne name, chrome-ice accent word).

---

## 11. Quality checklist (verify before every change ships)

- [ ] Typecheck, lint and `npm run build` pass on the first run
- [ ] No console errors or warnings on any page
- [ ] No horizontal scroll at 360, 390, 768, 1024, 1440 and 1920 px
- [ ] Every word is readable with JavaScript disabled
- [ ] No grey placeholder blocks and no `{PLACEHOLDER` text renders anywhere
- [ ] Chrome ice appears only where section 4 allows it, and `--markup` only on the one markup note
- [ ] Only the five type families are used (Kalam only for markup notes and greetings), and the scale comes only from the tokens
- [ ] Reduced motion and mobile fallbacks work
- [ ] Every element aligns to the 12 / 8 / 4 column grid (check with `?grid=1`)
- [ ] Every small button, tag, status and label link uses the one `Chip` component
