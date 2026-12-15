# Apical Dental Homepage — Client Handoff (v2 enhancement)

**Date:** 2026-04-24
**Target site:** https://1.josh.wpfarmpowered.com/apicaldental/
**Home page ID:** 12 · **Elementor kit ID:** 7

---

## What's currently LIVE

The frontend renders the 5-section v1 layout: hero / problem / proof / dso-case / cta.
Title updated to "Apical Dental — Home". Fraunces + Inter typography, bone/graphite/terracotta palette.

## What's STORED in Elementor (but not rendering — see blocker)

`_elementor_data` meta on page 12 contains the v2 enhanced build (9 sections, 102 unique element IDs). The v2 build adds everything the current design was missing:

1. **`sec00nav`** — sticky top navigation bar (APICAL wordmark left · Technology / Proof / For DSOs links + "Book demo" pill right · mobile-only simplified version with just the CTA)
2. **`sec01hero`** — enhanced hero with Unsplash dental/clinic image on right, fadeInUp animation stagger on headline/subhead/buttons (0/120/240/360ms), "Watch the 2-min film →" secondary CTA, FA arrow icon on primary CTA, `hover_animation: grow` on button, asymmetric 55/45 grid, 90vh min-height on desktop, mobile font-size reduced to 2.25rem (was 2.5), letter-spacing softened on mobile
3. **`sec02trust`** — new thin trust-bar strip with hairline dividers above and below ("Trusted by the DSOs that set the standard" + 5 placeholder DSO names in Fraunces)
4. **`sec03prob`** — problem section expanded with 3-up inline icon-list (terracotta dots): "8,000 specialists for 200M patients", "40% of complex cases refer out", "Half-day surgical blocks, wasted"
5. **`sec04how`** — new "How it works" section with 3 numbered steps, each with a Font Awesome icon (camera / robot / tooth), step label, Fraunces H3, description, staggered fadeInUp animations across step 01→02→03
6. **`sec05proof`** — proof section with Unsplash portrait image on right (saturate 80% contrast 105% filter), divider under quote, fadeIn on image
7. **`sec06dso`** — DSO case with FA icons added to each of the 4 stats (chart-line, scale-balanced, clock-rotate-left, infinity), mobile 2-column grid (was 4 on mobile, now 2×2), 3.25rem metrics on desktop / 2.5rem mobile
8. **`sec07cta`** — CTA with FA arrow icon and `grow` hover animation on the Book-a-demo button
9. **`sec08foot`** — 4-column footer (brand + tagline + email contact · Product links · Company links · Elsewhere/social links), hairline divider, copyright + Privacy/Terms bottom row, full dark graphite background

**Mobile optimizations included in v2:**
- Hero: font-size 5.25rem → 3.25rem tablet → 2.25rem mobile · letter-spacing -2px → -0.5px mobile
- Section padding: 140/40 desktop → 96/32 tablet → 72/22 mobile (saves horizontal bleed at 390px)
- Problem H2: 2.75rem → 2.25 → 1.65rem mobile, letter-spacing softened to -0.3px
- How-it-works: 3-column desktop, full-stack on mobile (each step `_inline_size_mobile: 100`)
- DSO stats: 4-column desktop, 2×2 on mobile (`_inline_size_mobile: 50`)
- Hero image: 78vh desktop → 55vh tablet → 42vh mobile

**Premium animation budget:**
- All primary widgets have `_animation: fadeInUp` with staggered `_animation_delay` (0/100/200/300/400/500ms per section)
- Hero image uses `fadeIn` with 300ms delay for a subtle image-reveal effect
- Buttons use `hover_animation: grow` for a premium tactile feel
- Trust bar fades in gently at 150ms delay after scroll into view

---

## THE BLOCKER — Elementor render cache is stuck on v1

**Confirmed state:**
- `_elementor_data` in the database = **v2** (all 9 sections) — verified via WP REST GET /pages/12
- Frontend renders = **v1** (5 sections) — verified via Playwright DOM inspection
- `_elementor_edit_mode` = "builder" · `_elementor_template_type` = "wp-page"

**What we tried that didn't work:**
- Clearing `_elementor_css`, `_elementor_element_cache`, `_elementor_controls_usage`, `_elementor_inline_svg`, `_elementor_page_assets` individually and together
- The OFF→ON edit-mode cycle that worked for v1 (`edit_mode="" → edit_mode="builder"`)
- Updating the page title (writes went through — "Apical Dental — Home" is now the post title)
- Updating `post_content.raw` to force a filter re-run
- Multiple query-string cache-busts on the frontend URL

**Likely cause:** the WP Farm Powered hosting layer uses a persistent object cache (Redis / Memcached) that's holding the rendered HTML keyed on post_id=12. REST meta writes bump `post_modified` but don't invalidate the object-cache entry that Elementor's Frontend class uses on render.

**Unblock action (60 seconds, manual, in WP admin):**
1. Log into https://1.josh.wpfarmpowered.com/apicaldental/wp-admin/
2. **Pages → Home → "Edit with Elementor"**
   The editor loads with all 9 v2 sections already populated (navbar, hero, trust, problem, how-it-works, proof, DSO, CTA, footer) because `_elementor_data` is correct.
3. Click **Update** in the bottom-left of the Elementor editor
   This triggers Elementor's `Plugin::$instance->files_manager->clear_cache()` which rebuilds CSS, invalidates the object-cache entry, and regenerates the rendered HTML from `_elementor_data`.
4. Visit https://1.josh.wpfarmpowered.com/apicaldental/ → the v2 design will now render.

**Alternative if that doesn't flush:** In wp-admin → Tools → Elementor → **Regenerate CSS & Data** → then **Sync Library**. Then purge any hosting cache (wp-admin header usually has a "Purge cache" button if a caching plugin is active).

---

## Content placeholders still needed from client

| # | Section | Widget | Needed |
|---|---|---|---|
| 1 | Hero | `w01b01` image | Replace `placeholder-hero.jpg` URL with real hero photo (surgical field or tooth scan). Currently using Unsplash stock for scaffold visual |
| 2 | Trust bar | `wtrust02` | Replace 5 placeholder DSO names (Heartland · Aspen · Pacific · Great Expressions · DentaQuest) with real logos or approved brand names |
| 3 | Proof | `w05b01` image | Replace portrait Unsplash URL with real clinician headshot |
| 4 | Proof | `w05a02` + `w05a04` | Confirm quote text and attribution (Dr. Helena Martínez is placeholder) |
| 5 | DSO Case | `ds1a..ds4a` | Confirm the 4 headline metrics (3x / $0 / 24/7 / ∞) match real data the client is willing to publish |
| 6 | Footer | all nav links | Update `href="#technology"` etc. with real URLs once interior pages exist |
| 7 | Contact | `w07a04` button + footer `ft1c` | Confirm `info@calldental.ai` is the correct destination; otherwise swap |

---

## Design tokens (`wp-build/globals.json`)

**Colors (inlined as hex everywhere — DRY at the source-file level):**
- `g-graphite` `#1A1A1C` · primary text & dark section backgrounds
- `g-bone` `#F3EEE5` · light section backgrounds & text on dark
- `g-terracotta` `#B85C3C` · CTA buttons & single standout metric per section
- `g-slate` `#2F4858` · reserved (not yet used in v2)
- Support: `rgba(26,26,28,0.08/.12/.15/.5/.75/.8)` neutrals and `rgba(243,238,229,0.1/.3/.5/.6/.78)` for dark-mode transparencies

**Fonts (both via Elementor's auto Google Fonts loader):**
- **Fraunces** Variable — all display headings (300 italic at hero/CTA · 400 at H2/H3 · 500 at brand wordmark)
- **Inter** — all UI text (11px–15px · 400/500 weights · uppercase eyebrows at 2px letter-spacing)

**Section rhythm:** NAV · LIGHT · LIGHT · LIGHT · LIGHT · DARK · LIGHT · DARK · DARK-FOOT

---

## File artifacts

```
wp-build/
├── globals.json                     design tokens
├── page-meta.json                   home_page_id=12, kit_post_id=7
├── sections/
│   ├── 00-navbar.json               sticky fixed-top nav (desktop + mobile variants)
│   ├── 01-hero.json                 hero with Unsplash image + animation stagger
│   ├── 02-trust.json                thin trust-bar strip
│   ├── 03-problem.json              problem + 3-up inline icon-list
│   ├── 04-how.json                  3-step "How it works" with FA icons
│   ├── 05-proof.json                dark proof + portrait image
│   ├── 06-dso-case.json             4 icon+stat blocks with dividers
│   ├── 07-cta.json                  dark CTA with italic Fraunces + CTA button
│   └── 08-footer.json               4-column dark footer + copyright row
├── home-elementor.json              assembled v2 array (9 sections, 102 unique ids)
├── assemble.mjs                     concatenator (glob sections/*.json sorted alphabetically)
├── build-payload.mjs                produces meta-payload.json with escaped _elementor_data
├── build-chunks.mjs                 splits escaped payload into 2 readable chunks for inline tool calls
└── verify/screenshots/
    ├── before/                      WP default "Hello world" baseline
    └── after/                       current live state (v1 rendering due to blocker)
```

---

## Next engineering steps (post-unblock)

1. **Client clicks "Update" in Elementor editor** (60s, above) → v2 renders live
2. Re-run Playwright after-screenshots at 1440 / 768 / 390 to confirm visual parity with the JSON spec
3. Register the 4 global colors + 2 global fonts in Elementor **Site Settings** so widgets can reference them by global ID (purely cosmetic; makes future UI edits easier but doesn't change rendered output)
4. Upload real placeholder replacements via WP Media Library → copy resulting URLs into the 7 placeholders listed above → re-run `node wp-build/assemble.mjs` → re-push
5. Wire up navbar anchor links to real interior pages once those exist (Technology, Proof, For DSOs, Contact)
6. Consider moving nav + footer into Elementor **Theme Builder → Header / Footer** templates so they become global template parts across future pages instead of per-page widgets
