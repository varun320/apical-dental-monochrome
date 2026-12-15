# Apical Dental — Homepage Minimal Redesign

**Date:** 2026-04-24
**Scope:** Homepage only (Phase 1). Interior pages and content pass are explicitly out of scope.
**Source of truth:** WordPress / Elementor at `https://1.josh.wpfarmpowered.com/apicaldental/`. The existing Next.js repo becomes a legacy sandbox.
**Client feedback driving this:** the current site is "too much." Target aesthetic: minimal, clean, editorial.

---

## 1. Design direction

**Editorial Minimal.** Magazine-spread character: asymmetric 12-col layouts, thin hairline rules between sections, quiet numeric section labels (`01 —`), modern serif display, generous whitespace. Reference register: Aesop, NYT T Magazine, IDEO — confident, grown-up, craft-forward.

## 2. Palette (4 tokens, nothing else)

| Token | Hex | Role |
|---|---|---|
| `--bone` | `#F3EEE5` | Warm ivory — default light-section background |
| `--graphite` | `#1A1A1C` | Near-black with faint warmth — body text on light, background on dark sections |
| `--terracotta` | `#B85C3C` | Earth accent — hero underline, section-number glyph, link hover |
| `--slate` | `#2F4858` | Cool slate-navy — **CTA buttons only**, never anywhere else |

Hairlines, borders, muted text, and dark-section inversions all derive from `graphite` or `bone` at reduced opacity. No additional palette tokens.

**Three sacred rules:**
1. Terracotta never touches body text. Only: one hero word underline, section numbers, link hover states.
2. Slate appears only on CTA buttons.
3. No gradients, no glows, no drop shadows except a single soft `0 1px 2px graphite/8` under the CTA button.

## 3. Typography

- **Display** (all headings): **Fraunces Variable** (Google Fonts) — modern editorial serif
  - Hero H1: `clamp(3rem, 6vw, 5.5rem)`, weight 300, optical size 144
  - Section H2: `clamp(2rem, 3.2vw, 3rem)`, weight 400, optical size 72
  - One word in Hero H1 rendered in italic + underlined in terracotta (the single decorative moment on the page)
- **Body / UI**: **Inter** (already in project, reused)
  - Body: 17px / 1.6 / graphite @ 85%
  - Section label: 12px uppercase, letter-spacing 0.16em, graphite @ 55%, tabular-nums, format `01 — The Problem`
  - Caption: 14px graphite @ 60%

## 4. Section rhythm (light/dark)

Five sections, pattern **L · L · D · L · D**:

```
01 Hero           L   editorial open
02 Problem+Scope  L   quiet continuation
03 Proof          D   mid-page gravitas moment
04 DSO Case       L   return to light, data-led
05 CTA            D   dark bookend
```

Light dominant. Dark is reserved for the two moments that must carry weight.

## 5. Grid, spacing, ornament

- Max content width: 1200px
- 12-col grid desktop / stacked mobile
- Section padding: `py-[clamp(6rem, 9vw, 10rem)]`
- Hairline rule above each section title: 1px `graphite/10` on light, `bone/10` on dark
- No cards, no rounded containers, no shadows except under the CTA button

## 6. Section wireframes

### 01 — Hero (LIGHT, bone)

```
APICAL DENTAL                 Technology  About  DSOs  ⎡CTA⎤   ← minimal nav
───────────────────────────────────────────────────────────────

apical dental — est. 2024

Human expertise.                          ┌──────────────┐
‒Robotic‒ precision.                      │  editorial   │
  ↑ italic + terracotta underline          │  photograph  │
                                           │              │
One short paragraph (~60 words max),      │  (robot or   │
quiet and confident. graphite/85.         │  craftsman's │
                                           │  hand)       │
⎡ Partner with us → ⎤                     │              │
  slate button                             └──────────────┘
```

**Cut:** full-viewport video/grid pattern, floating icons, stats bar, border-beam, glow. **Kept:** wordmark, headline, one paragraph, one CTA, one photo.

### 02 — Problem + Scope merged (LIGHT, bone)

```
──────────────────────── hairline ──────────────────────────
 01 — The Problem

┌── col 1-4 ──┐  ┌────── col 5-12 ──────────────────────────┐
│ Scaling     │  │ The dental lab industry has always been  │
│ craft has   │  │ bottlenecked by a simple truth: master   │
│ always been │  │ craftsmen don't scale. We've spent 40    │
│ the         │  │ years operating inside that constraint.  │
│ problem.    │  │ Now, for the first time, there's a way   │
│             │  │ through it.                              │
└─────────────┘  └──────────────────────────────────────────┘

──────────── thin rule ────────────

 40+           800+          500+           0
 Years         Adaptations   DSO offices    Regulatory
 expertise                                  barriers
```

Stats row moves here from the old hero, making Problem + Scope a single editorial spread. No cards, no borders, vertical `graphite/10` dividers between metrics.

### 03 — Proof (DARK, graphite)

```
════════════════════════════════════════════════════════════
 02 — Proof                                     ← bone/55

  Why dental laboratories                       ← H2 Fraunces, bone
  trust us.

┌─── col 1-6 ────────────────┐   ┌── col 7-12 ──┐
│ "Quote from an authority,  │   │               │
│  Fraunces italic, ~20px."   │   │  editorial    │
│  ‒ Dr. Name, Institution   │   │  portrait     │
│                             │   │  (monochrome) │
│ "Second short quote."      │   │               │
│  ‒ Name, DSO Partner       │   │               │
│                             │   │               │
│ "Third short quote."       │   │               │
│  ‒ Name, Industry Group    │   └───────────────┘
└────────────────────────────┘

─────────────── bone/10 rule ───────────────

 FEATURED IN   Journal of Prosthodontics · ADA · DSO Review
```

Consolidated from old Authority + SocialProof sections. Single dark mid-page spread.

### 04 — DSO Case (LIGHT, bone)

```
────────────────────────── hairline ─────────────────────────
 03 — The DSO Case

          Built for scale.                    ← H2 Fraunces, centered

    One-paragraph body (~40 words, max-w-prose,
    centered, graphite/85) stating the business
    case in plain language.

    ─────────────────────────────────

      3x           $0           24 / 7         ∞
      Cases / day  Regulatory   Availability   Capacity
                   overhead

    ─────────────────────────────────

            Request full case study →    ← plain link, terracotta on hover
```

### 05 — CTA (DARK, graphite)

```
════════════════════════════════════════════════════════════

                        — close —

              Partner with us.              ← H2 Fraunces, bone

    Pioneering dental automation for the next decade.

              ⎡ Start the conversation → ⎤  ← slate button

              info@calldental.ai           ← caption bone/55
```

## 7. Motion

- **Removed:** GSAP, Lenis smooth scroll, Framer Motion heavy scroll-trigger effects, number tickers, border-beam, animated grid, floating icons, parallax, text-reveal.
- **Kept:** single `fade-in + 8px slide-up on in-view` on H2s and body blocks (140ms ease-out, fires once). CTA button hover: 120ms opacity shift only.
- **`prefers-reduced-motion`:** disables the fade entirely. Elements render at final state.

## 8. Responsive

- **Desktop (≥1024px):** wireframes as shown, 12-col asymmetric.
- **Tablet (640–1023px):** asymmetric splits collapse to 2-col symmetric. Hero photo stacks below headline.
- **Mobile (<640px):** all layouts stack. Stats row in Problem becomes 2×2 grid. Section padding tightens to `py-16`.
- Implemented via Elementor's built-in breakpoint controls; no custom media queries.

## 9. Accessibility (WCAG AA)

| Pair | Contrast | Use |
|---|---|---|
| graphite on bone | 15.1 : 1 | body text on light |
| slate on bone | 8.6 : 1 | CTA button |
| terracotta on bone | 4.7 : 1 | headings, links — not body |
| bone on graphite | 15.1 : 1 | all text on dark sections |

Focus rings: 2px terracotta outline on all interactive elements. `prefers-reduced-motion` honored.

## 10. WordPress / Elementor authoring model

### Global registration
- 4 colors → Elementor Global Colors: `g-graphite`, `g-bone`, `g-terracotta`, `g-slate`
- 2 fonts → Elementor Global Fonts: Fraunces (Heading), Inter (Body)
- `@import` for Fraunces goes into Elementor → Site Settings → Custom CSS
- Every widget references globals; zero hardcoded hex

### Widget tree per section
All sections use Elementor stock primitives only — no custom widgets, no shortcodes.

- **Hero** — `section` → `2-col (66/33)` → L: heading + text + button · R: image
- **Problem** — `section` → heading (label) + divider + `2-col (33/67)` (title + body) + `inner-section (4-col)` (stats)
- **Proof** — `section (bg=g-graphite)` → heading (label) + heading (H2) + `2-col (50/50)` (quotes + portrait) + divider + text (caption)
- **DSO Case** — `section` → heading (label) + heading (H2 centered) + text + divider + `inner-section (4-col)` (metrics) + divider + text (link)
- **CTA** — `section (bg=g-graphite)` → heading (label) + heading (H2) + text + button + text (caption)

Per-element Custom CSS is used only for: hairlines (1px rules), the italic+underlined hero word, tabular-nums on stats, and the CTA button soft shadow.

### Image strategy
Two images needed on the homepage: hero photograph and proof portrait. For initial V1 push, both are licensed editorial placeholders (warm-tone craft/hand imagery, desaturated). Swap via WP Media Library — no code change needed since images are referenced by Media ID.

### Push workflow
1. **Pre-flight** — restart Claude Code so `apical-elementor` and `apical-wordpress` tool schemas load. Smoke-test with `get_page_id_by_slug`.
2. **Register globals** — push 4 colors + 2 fonts into Elementor Global Styles. Preferred path: Elementor MCP if it exposes kit/global-style mutations. Fallback: write the values into Elementor's kit post meta (`_elementor_page_settings` on the active kit post) via the WordPress MCP's post-meta tool, which reaches the same store. Final fallback if neither is available: one-time manual edit in Elementor → Site Settings (we still author the page widgets by the global IDs, so the manual step is a single 2-minute action, not recurring).
3. **Build page JSON** — assemble full homepage Elementor widget tree as `wp-build/home-elementor.json`.
4. **Push** — `update_page_from_file` on the existing home page (or `create_page` if none exists). Preserve slug.
5. **Verify** — Playwright screenshots at 1440 / 768 / 390 widths, compared against these wireframes.
6. **Report** — live URL, screenshots, and a content-TODO list (photos, real quotes, final stat values).

## 11. Explicit non-goals for Phase 1

- Interior pages (Technology, About, For DSOs, Contact) — Phase 2.
- Real client content (quotes, photos, final numbers) — Phase 3, client-supplied.
- Blog / case-study subpages — not planned.
- Accessibility audit beyond contrast + reduced-motion — not required this phase.
- Next.js repo changes — it becomes a legacy sandbox. No edits to `src/` in Phase 1.

## 12. Success criteria

- Homepage on `https://1.josh.wpfarmpowered.com/apicaldental/` renders the five sections at the specified breakpoints with no layout drift versus wireframes.
- Palette audit passes: every color used is one of the 4 global tokens (or derived opacity thereof). No cyan/mint/gold anywhere.
- Motion audit passes: no GSAP, no Lenis, no tickers. Only the approved fade-in.
- Lighthouse Performance ≥ 90 on the pushed page (minimal assets should make this straightforward).
- Client sign-off: "minimal / clean" read is achieved.

## 13. Known risks

1. **Elementor global fonts may require a Pro license** — if Custom Fonts aren't available on the current plan, fall back to Google Fonts widget-level declarations (still clean, still DRY through globals).
2. **Apical-scope MCP tool schemas load on session restart only** — Phase 1 execution requires one Claude Code restart after this spec is approved.
3. **Hero/Proof images are placeholders in V1** — flagged in the content-TODO list; client must supply finals before public launch.
4. **Plain permalinks setting on the WP host strips Authorization headers** — already fixed (documented in memory); not a risk for this spec.
5. **Elementor global-style MCP endpoint may not exist** — mitigated by the three-tier fallback in §10.2 (MCP → post-meta → one-time manual).

## 14. Content TODO (hand-off list for client)

- [ ] Hero photograph (vertical, editorial, warm-tone) — final replacement for placeholder
- [ ] Proof portrait (editorial, monochrome-friendly) — final replacement for placeholder
- [ ] 3 × short attributed quotes for Proof section (Fraunces italic, ~1 sentence each)
- [ ] `FEATURED IN` list (3–6 publication / organization names)
- [ ] Final DSO Case metrics (current placeholders: 3x / $0 / 24/7 / ∞)
- [ ] CTA email + phone line
