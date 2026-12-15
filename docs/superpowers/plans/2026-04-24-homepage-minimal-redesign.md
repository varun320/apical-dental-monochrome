# Apical Dental Homepage Minimal Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a minimal-editorial homepage redesign to the live WordPress site at `https://1.josh.wpfarmpowered.com/apicaldental/` via the apical-elementor + apical-wordpress MCPs, using 4 global colors, 2 global fonts, 5 Elementor sections, and zero custom widgets.

**Architecture:** The homepage is authored as a tree of Elementor stock widgets (section / column / heading / text-editor / button / image / divider). Palette + fonts are registered once as Elementor Global Colors / Global Fonts (on the active Elementor "kit" post), then every widget references them by global ID. Page data is assembled as a JSON artifact locally under `wp-build/`, then pushed in one MCP call. Verification is Playwright screenshots at 1440 / 768 / 390 widths, compared against the approved wireframes in the spec.

**Tech Stack:** WordPress + Elementor (live remote site), apical-elementor MCP (page CRUD), apical-wordpress MCP (post meta / kit settings), Playwright MCP (visual verification), Node.js (local JSON assembly — no frameworks).

**Spec reference:** `docs/superpowers/specs/2026-04-24-homepage-minimal-redesign-design.md`

---

## File Structure

All build artifacts live under `wp-build/` at the repo root (untracked if already gitignored; force-add if the user wants them committed — confirm in Task 1).

| Path | Responsibility |
|---|---|
| `wp-build/globals.json` | Kit-level Elementor globals: 4 colors + 2 fonts |
| `wp-build/template-reference.json` | Raw JSON of an existing Elementor page pulled during Task 3, used as the widget-settings shape reference |
| `wp-build/sections/01-hero.json` | Hero section (LIGHT) as an Elementor section element |
| `wp-build/sections/02-problem.json` | Problem + Scope merged (LIGHT) |
| `wp-build/sections/03-proof.json` | Proof (DARK) |
| `wp-build/sections/04-dso-case.json` | DSO Case (LIGHT) |
| `wp-build/sections/05-cta.json` | CTA (DARK bookend) |
| `wp-build/home-elementor.json` | Assembled full-page data, pushed via MCP |
| `wp-build/verify/playwright-verify.mjs` | Headless Playwright script that screenshots 3 breakpoints and asserts key content |
| `wp-build/verify/screenshots/before/` | Baseline screenshots (captured in Task 2) |
| `wp-build/verify/screenshots/after/` | Post-push screenshots (captured in Task 11) |
| `docs/client-handoff/content-todo.md` | List of placeholders the client must supply (quotes, photos, final numbers) |

**File-boundary principle:** one section per file so they can be re-pushed independently during iteration. Full-page assembly is a 30-line script, not a monolith.

---

## Task 1: Pre-flight — verify apical-* MCP tool schemas are loaded

**Files:**
- Create: `wp-build/` (directory only)
- Read: existing `.gitignore` to confirm `wp-build/` tracking policy

**Context:** At the start of the prior session, `apical-elementor` and `apical-wordpress` MCPs were connected but their tool schemas were deferred. A Claude Code restart is required before any `mcp__apical-elementor__*` tool is callable. The `billybeck-elementor` MCP is a different WordPress install and must not be used.

- [ ] **Step 1: Confirm the session has been restarted since MCP setup**

Ask the user / confirm that Claude Code was restarted after the apical MCPs were added. If not, pause and request a restart — the remaining tasks cannot proceed without `mcp__apical-elementor__*` tools loaded.

- [ ] **Step 2: Smoke-test the apical-elementor MCP**

Call: `mcp__apical-elementor__get_page_id_by_slug` with `slug: "home"`.
Expected: returns a numeric page ID, OR a "not found" response. Either is acceptable — we only need to prove the MCP responds.

If ToolSearch shows the tool but a call returns a connection error, stop and surface the error to the user.

- [ ] **Step 3: Smoke-test the apical-wordpress MCP**

Call an Automattic-MCP low-impact read — e.g. list pages via the WP MCP's `wp_list_posts` / equivalent (exact tool name exposed after restart). Confirm it returns JSON including the Apical site's pages.

- [ ] **Step 4: Create the `wp-build/` directory and check .gitignore**

```bash
mkdir -p wp-build/sections wp-build/verify/screenshots/before wp-build/verify/screenshots/after
grep -E '^wp-build/?$' .gitignore || echo "wp-build/ is NOT gitignored (tracked by default)"
```

If `wp-build/` is gitignored, ask the user whether to untrack it (recommended — the JSON is source of truth for page content) or leave it local-only.

- [ ] **Step 5: Commit the empty scaffold (only if `wp-build/` will be tracked)**

```bash
git add wp-build/.gitkeep
git commit -m "chore: scaffold wp-build for homepage redesign artifacts"
```

Place a `.gitkeep` in each empty subfolder if the tree should commit empty.

---

## Task 2: Capture baseline screenshots of the live homepage

**Files:**
- Create: `wp-build/verify/screenshots/before/home-1440.png`
- Create: `wp-build/verify/screenshots/before/home-768.png`
- Create: `wp-build/verify/screenshots/before/home-390.png`

**Context:** We capture the current state at three breakpoints so that after the push we have a direct before/after visual diff to share with the client and to confirm the design actually changed.

- [ ] **Step 1: Launch Playwright MCP browser**

Call `mcp__playwright__browser_navigate` with `url: "https://1.josh.wpfarmpowered.com/apicaldental/"`.
Wait for network idle (browser_wait_for).

- [ ] **Step 2: Capture 1440px baseline**

```
mcp__playwright__browser_resize { width: 1440, height: 900 }
mcp__playwright__browser_take_screenshot { fullPage: true, filename: "wp-build/verify/screenshots/before/home-1440.png" }
```

Expected: PNG file created.

- [ ] **Step 3: Capture 768px baseline**

```
mcp__playwright__browser_resize { width: 768, height: 1024 }
mcp__playwright__browser_take_screenshot { fullPage: true, filename: "wp-build/verify/screenshots/before/home-768.png" }
```

- [ ] **Step 4: Capture 390px baseline**

```
mcp__playwright__browser_resize { width: 390, height: 844 }
mcp__playwright__browser_take_screenshot { fullPage: true, filename: "wp-build/verify/screenshots/before/home-390.png" }
```

- [ ] **Step 5: Commit baselines**

```bash
git add wp-build/verify/screenshots/before/
git commit -m "chore: capture homepage baseline screenshots"
```

---

## Task 3: Discover home page ID, active kit ID, and download a template reference

**Files:**
- Create: `wp-build/template-reference.json`
- Create: `wp-build/page-meta.json` (IDs and slugs we need for subsequent tasks)

**Context:** Before we author widget JSON we need (a) the home page's numeric ID (so `update_page_from_file` hits the right post), (b) the Elementor "active kit" post ID (where global colors/fonts live), and (c) a real Elementor page's JSON as a shape reference for widget `settings` fields — we will not author these blindly.

- [ ] **Step 1: Get the home page ID**

```
mcp__apical-elementor__get_page_id_by_slug { slug: "home" }
```

If it returns null, try `slug: "frontpage"`, `slug: "front-page"`, or list pages via the WP MCP to find the page set as `show_on_front`. Record the resulting ID as `HOME_PAGE_ID` in `wp-build/page-meta.json`.

If NO page is set as the site homepage (WP Admin → Reading → "Your latest posts"), flag this to the user and ask whether to:
(a) create a new page and set it as the static front page, or
(b) have the user set an existing page as the static front page manually first.

- [ ] **Step 2: Read the home page's current Elementor data**

```
mcp__apical-elementor__download_page_to_file { page_id: HOME_PAGE_ID, file_path: "wp-build/template-reference.json" }
```

Expected: a file containing the current home page's Elementor `_elementor_data` structure. This is both our rollback snapshot AND our widget-settings shape reference.

- [ ] **Step 3: Identify the active Elementor kit post ID**

Call the WP MCP to read the `elementor_active_kit` WordPress option:

```
mcp__apical-wordpress__get_option { option_name: "elementor_active_kit" }
```

(Exact WP MCP tool name resolves after restart; `get_option` / `wp_get_option` are the likely shapes.) Record the integer as `KIT_POST_ID` in `wp-build/page-meta.json`.

- [ ] **Step 4: Record the meta file**

Create `wp-build/page-meta.json`:

```json
{
  "home_page_id": 0,
  "kit_post_id": 0,
  "site_url": "https://1.josh.wpfarmpowered.com/apicaldental",
  "captured_at": "2026-04-24"
}
```

Replace the zeros with the real values from Steps 1 and 3.

- [ ] **Step 5: Commit**

```bash
git add wp-build/page-meta.json wp-build/template-reference.json
git commit -m "chore: capture home page ID, kit ID, and template reference"
```

---

## Task 4: Register Elementor global colors and global fonts

**Files:**
- Create: `wp-build/globals.json`

**Context:** Elementor stores global colors and fonts in the kit post's `_elementor_page_settings` meta field as a JSON object with `system_colors`, `custom_colors`, `system_typography`, `custom_typography` arrays. We write our 4 colors + 2 fonts into `custom_colors` + `custom_typography` so every widget can reference them by ID. Fraunces is loaded via an `@import` line in the kit's `custom_css` field (Site Settings → Custom CSS); Inter is already served by most WP themes, but we register the `@import` for both to be safe.

- [ ] **Step 1: Write the globals artifact**

Create `wp-build/globals.json`:

```json
{
  "custom_colors": [
    { "_id": "g-graphite",   "title": "Graphite",   "color": "#1A1A1C" },
    { "_id": "g-bone",       "title": "Bone",       "color": "#F3EEE5" },
    { "_id": "g-terracotta", "title": "Terracotta", "color": "#B85C3C" },
    { "_id": "g-slate",      "title": "Slate CTA",  "color": "#2F4858" }
  ],
  "custom_typography": [
    {
      "_id": "g-heading",
      "title": "Heading — Fraunces",
      "typography_typography": "custom",
      "typography_font_family": "Fraunces",
      "typography_font_weight": "300"
    },
    {
      "_id": "g-body",
      "title": "Body — Inter",
      "typography_typography": "custom",
      "typography_font_family": "Inter",
      "typography_font_weight": "400"
    }
  ],
  "custom_css": "@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,200..900;1,9..144,200..900&family=Inter:wght@300;400;500;600&display=swap');\n\n/* Apical Dental — minimal redesign global styles */\n.ap-hero-italic { font-style: italic; background-image: linear-gradient(to top, var(--e-global-color-g-terracotta) 2px, transparent 2px); background-repeat: no-repeat; background-position: 0 92%; background-size: 100% 100%; padding-bottom: 2px; }\n.ap-prose { max-width: 640px; margin-left: auto; margin-right: auto; }\n.ap-link-terracotta { cursor: pointer; transition: color 120ms ease-out; }\n.ap-link-terracotta:hover { color: var(--e-global-color-g-terracotta); }\n\n/* AA-compliant focus ring */\na:focus-visible, button:focus-visible, .elementor-button:focus-visible { outline: 2px solid var(--e-global-color-g-terracotta); outline-offset: 3px; }\n\n/* Honor reduced-motion: disable Elementor entrance animations entirely */\n@media (prefers-reduced-motion: reduce) { .elementor-invisible, [data-settings*=\"animation\"] { opacity: 1 !important; transform: none !important; visibility: visible !important; animation: none !important; transition: none !important; } }\n"
}
```

- [ ] **Step 2: Merge globals into the kit's `_elementor_page_settings` meta**

Preferred path — if the Elementor MCP exposes a kit-setting tool, use it:

```
mcp__apical-elementor__update_kit_settings { kit_post_id: KIT_POST_ID, settings: <contents of wp-build/globals.json> }
```

Fallback path — use the WordPress MCP to update post meta directly:

```
mcp__apical-wordpress__get_post_meta { post_id: KIT_POST_ID, key: "_elementor_page_settings" }
  → parse the returned JSON
  → merge our 3 arrays (custom_colors, custom_typography) and replace custom_css
  → serialize back to JSON
mcp__apical-wordpress__update_post_meta { post_id: KIT_POST_ID, key: "_elementor_page_settings", value: <merged JSON> }
```

Final fallback — if neither MCP exposes kit-meta writes, stop and ask the user to paste the colors and fonts into WP Admin → Elementor → Site Settings → Global Colors / Global Fonts manually. This is a 2-minute one-time action; the rest of the plan still proceeds.

- [ ] **Step 3: Trigger Elementor CSS regen**

After updating the kit, call the WP MCP to flush Elementor's CSS cache (so global-token CSS variables are regenerated):

```
mcp__apical-wordpress__delete_option { option_name: "elementor_css_print_method" }
```

Or equivalent — the exact shape depends on the WP MCP's available tool surface. If no cache-flush tool exists, the change will still propagate on the next page save or within ~60 seconds.

- [ ] **Step 4: Verify globals rendered**

Open the home page in Playwright and run `browser_evaluate` with:

```js
() => {
  const s = getComputedStyle(document.documentElement);
  return {
    graphite: s.getPropertyValue('--e-global-color-g-graphite').trim(),
    bone:     s.getPropertyValue('--e-global-color-g-bone').trim(),
    terracotta: s.getPropertyValue('--e-global-color-g-terracotta').trim(),
    slate:    s.getPropertyValue('--e-global-color-g-slate').trim()
  };
}
```

Expected: all four return the hex values from `globals.json`. If any return empty, the kit write didn't take — redo Step 2.

- [ ] **Step 5: Commit**

```bash
git add wp-build/globals.json
git commit -m "feat: register Elementor global colors and fonts"
```

---

## Task 5: Build Hero section JSON artifact

**Files:**
- Create: `wp-build/sections/01-hero.json`

**Context:** LIGHT section. Two-column 66/33 split. Left: tiny kicker → large Fraunces H1 ("Human expertise. *Robotic* precision.") → short paragraph → slate CTA button. Right: single editorial photo. Section uses `background_color` = `g-bone` global, H1 uses `g-heading` typography global with per-instance size override (clamp), the word "Robotic" is wrapped in a `<span>` with per-element Custom CSS giving `font-style: italic; border-bottom: 2px solid var(--e-global-color-g-terracotta); padding-bottom: 0.1em;`.

- [ ] **Step 1: Generate 4 random 7-char hex IDs for section/columns/widgets**

Elementor requires unique IDs. Node one-liner:

```bash
node -e "for (let i = 0; i < 12; i++) console.log(require('crypto').randomBytes(4).toString('hex').slice(0,7))"
```

Use the first 12 IDs in this section's tree.

- [ ] **Step 2: Write the section JSON**

Create `wp-build/sections/01-hero.json`:

```json
{
  "id": "<ID_1>",
  "elType": "section",
  "settings": {
    "structure": "21",
    "content_width": { "unit": "px", "size": 1200 },
    "gap": "extended",
    "background_background": "classic",
    "background_color": "var(--e-global-color-g-bone)",
    "padding": { "unit": "rem", "top": "8", "right": "2", "bottom": "8", "left": "2", "isLinked": false },
    "padding_tablet": { "unit": "rem", "top": "6", "right": "1.5", "bottom": "6", "left": "1.5" },
    "padding_mobile": { "unit": "rem", "top": "4", "right": "1.25", "bottom": "4", "left": "1.25" }
  },
  "elements": [
    {
      "id": "<ID_2>",
      "elType": "column",
      "settings": { "_column_size": 66, "_inline_size": null },
      "elements": [
        {
          "id": "<ID_3>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "APICAL DENTAL — EST. 2024",
            "header_size": "div",
            "typography_typography": "custom",
            "typography_font_family": "Inter",
            "typography_font_size": { "unit": "px", "size": 12 },
            "typography_font_weight": "500",
            "typography_letter_spacing": { "unit": "px", "size": 2.6 },
            "typography_text_transform": "uppercase",
            "title_color": "rgba(26,26,28,0.55)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "2", "left": "0", "right": "0", "isLinked": false }
          }
        },
        {
          "id": "<ID_4>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "Human expertise.<br><span class=\"ap-hero-italic\">Robotic</span> precision.",
            "header_size": "h1",
            "typography_typography": "globals/typography?id=g-heading",
            "typography_font_size": { "unit": "rem", "size": 5.5 },
            "typography_font_size_tablet": { "unit": "rem", "size": 4 },
            "typography_font_size_mobile": { "unit": "rem", "size": 3 },
            "typography_line_height": { "unit": "em", "size": 1.05 },
            "typography_font_weight": "300",
            "title_color": "var(--e-global-color-g-graphite)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "2", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_5>",
          "elType": "widget",
          "widgetType": "text-editor",
          "settings": {
            "editor": "<p>The dental lab industry has always been bottlenecked by a simple truth: master craftsmen don't scale. We've spent forty years operating inside that constraint. Now, for the first time, there's a way through it.</p>",
            "typography_typography": "globals/typography?id=g-body",
            "typography_font_size": { "unit": "px", "size": 17 },
            "typography_line_height": { "unit": "em", "size": 1.6 },
            "text_color": "rgba(26,26,28,0.85)",
            "_css_classes": "ap-hero-body",
            "_margin": { "unit": "rem", "top": "0", "bottom": "2.5", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_6>",
          "elType": "widget",
          "widgetType": "button",
          "settings": {
            "text": "Partner with us →",
            "link": { "url": "#contact", "is_external": "", "nofollow": "" },
            "button_type": "",
            "background_color": "var(--e-global-color-g-slate)",
            "button_text_color": "var(--e-global-color-g-bone)",
            "hover_background_color": "var(--e-global-color-g-graphite)",
            "border_radius": { "unit": "px", "top": "2", "right": "2", "bottom": "2", "left": "2", "isLinked": true },
            "typography_typography": "globals/typography?id=g-body",
            "typography_font_weight": "500",
            "typography_letter_spacing": { "unit": "px", "size": 0.4 },
            "text_padding": { "unit": "rem", "top": "1.1", "right": "1.75", "bottom": "1.1", "left": "1.75" }
          }
        }
      ]
    },
    {
      "id": "<ID_7>",
      "elType": "column",
      "settings": { "_column_size": 33, "_inline_size": null },
      "elements": [
        {
          "id": "<ID_8>",
          "elType": "widget",
          "widgetType": "image",
          "settings": {
            "image": { "url": "PLACEHOLDER_HERO_IMAGE_URL", "id": 0 },
            "image_size": "full",
            "align": "right",
            "width": { "unit": "%", "size": 100 },
            "height": { "unit": "vh", "size": 70 },
            "object-fit": "cover",
            "border_radius": { "unit": "px", "top": "0", "right": "0", "bottom": "0", "left": "0", "isLinked": true }
          }
        }
      ]
    }
  ]
}
```

Replace every `<ID_N>` with a unique hex string from Step 1. Keep `PLACEHOLDER_HERO_IMAGE_URL` — Task 10 upload step replaces it.

- [ ] **Step 3: Define the per-element Custom CSS for the italic hero word**

Under section-level `settings` add:

```json
"custom_css": ".ap-hero-italic { font-style: italic; background-image: linear-gradient(to top, var(--e-global-color-g-terracotta) 2px, transparent 2px); background-repeat: no-repeat; background-position: 0 92%; background-size: 100% 100%; padding-bottom: 2px; }"
```

(Elementor Pro required for per-element Custom CSS. If the site is on free Elementor, move this to the kit's `custom_css` from Task 4.)

- [ ] **Step 4: Validate the JSON parses**

```bash
node -e "JSON.parse(require('fs').readFileSync('wp-build/sections/01-hero.json','utf8'))"
```

Expected: exits 0 silently. Any parse error → fix the JSON.

- [ ] **Step 5: Commit**

```bash
git add wp-build/sections/01-hero.json
git commit -m "feat(hero): author Hero section Elementor JSON"
```

---

## Task 6: Build Problem + Scope merged section JSON artifact

**Files:**
- Create: `wp-build/sections/02-problem.json`

**Context:** LIGHT section. Section label (`01 — The Problem`) → hairline divider → 2-col (33/67) (title on left, body paragraphs on right) → thin rule → inner 4-col stats row (`40+ Years expertise` / `800+ Adaptations` / `500+ DSO offices` / `0 Regulatory barriers`). No cards, no borders on stats — vertical dividers between inner columns only.

- [ ] **Step 1: Generate IDs**

```bash
node -e "for (let i = 0; i < 20; i++) console.log(require('crypto').randomBytes(4).toString('hex').slice(0,7))"
```

- [ ] **Step 2: Write the section JSON**

Create `wp-build/sections/02-problem.json` with the following top-level structure. Populate all `<ID_N>` slots with unique hex IDs from Step 1.

```json
{
  "id": "<ID_1>",
  "elType": "section",
  "settings": {
    "content_width": { "unit": "px", "size": 1200 },
    "background_background": "classic",
    "background_color": "var(--e-global-color-g-bone)",
    "padding": { "unit": "rem", "top": "8", "right": "2", "bottom": "8", "left": "2" },
    "padding_mobile": { "unit": "rem", "top": "4", "right": "1.25", "bottom": "4", "left": "1.25" }
  },
  "elements": [
    {
      "id": "<ID_2>",
      "elType": "column",
      "settings": { "_column_size": 100 },
      "elements": [
        {
          "id": "<ID_3>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "01 — The Problem",
            "header_size": "div",
            "typography_typography": "custom",
            "typography_font_family": "Inter",
            "typography_font_size": { "unit": "px", "size": 12 },
            "typography_font_weight": "500",
            "typography_letter_spacing": { "unit": "px", "size": 2.6 },
            "typography_text_transform": "uppercase",
            "title_color": "rgba(26,26,28,0.55)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "1", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_4>",
          "elType": "widget",
          "widgetType": "divider",
          "settings": {
            "color": "rgba(26,26,28,0.1)",
            "weight": { "unit": "px", "size": 1 },
            "width": { "unit": "%", "size": 100 },
            "_margin": { "unit": "rem", "top": "0", "bottom": "3", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_5>",
          "elType": "section",
          "isInner": true,
          "settings": { "structure": "33", "gap": "extended" },
          "elements": [
            {
              "id": "<ID_6>",
              "elType": "column",
              "settings": { "_column_size": 33 },
              "elements": [
                {
                  "id": "<ID_7>",
                  "elType": "widget",
                  "widgetType": "heading",
                  "settings": {
                    "title": "Scaling craft has always been the problem.",
                    "header_size": "h2",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "rem", "size": 2.5 },
                    "typography_font_size_mobile": { "unit": "rem", "size": 1.75 },
                    "typography_font_weight": "400",
                    "typography_line_height": { "unit": "em", "size": 1.15 },
                    "title_color": "var(--e-global-color-g-graphite)"
                  }
                }
              ]
            },
            {
              "id": "<ID_8>",
              "elType": "column",
              "settings": { "_column_size": 66 },
              "elements": [
                {
                  "id": "<ID_9>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p>The dental lab industry has always been bottlenecked by a simple truth: master craftsmen don't scale. We've spent forty years operating inside that constraint.</p><p>Now, for the first time, there's a way through it — Tesla's Optimus humanoid robot, trained against four decades of accumulated laboratory expertise, delivering surgical-grade accuracy at unprecedented scale.</p>",
                    "typography_typography": "globals/typography?id=g-body",
                    "typography_font_size": { "unit": "px", "size": 17 },
                    "typography_line_height": { "unit": "em", "size": 1.6 },
                    "text_color": "rgba(26,26,28,0.85)"
                  }
                }
              ]
            }
          ]
        },
        {
          "id": "<ID_10>",
          "elType": "widget",
          "widgetType": "divider",
          "settings": {
            "color": "rgba(26,26,28,0.1)",
            "weight": { "unit": "px", "size": 1 },
            "width": { "unit": "%", "size": 100 },
            "_margin": { "unit": "rem", "top": "4", "bottom": "3", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_11>",
          "elType": "section",
          "isInner": true,
          "settings": { "structure": "41", "gap": "no" },
          "elements": [
            {
              "id": "<ID_12>",
              "elType": "column",
              "settings": {
                "_column_size": 25,
                "border_border": "solid",
                "border_width": { "unit": "px", "top": "0", "right": "1", "bottom": "0", "left": "0" },
                "border_color": "rgba(26,26,28,0.1)",
                "padding": { "unit": "rem", "top": "0", "right": "2", "bottom": "0", "left": "0" }
              },
              "elements": [
                {
                  "id": "<ID_13>",
                  "elType": "widget",
                  "widgetType": "heading",
                  "settings": {
                    "title": "40+",
                    "header_size": "div",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "rem", "size": 3.5 },
                    "typography_font_weight": "300",
                    "title_color": "var(--e-global-color-g-graphite)",
                    "_margin": { "unit": "rem", "top": "0", "bottom": "0.5", "left": "0", "right": "0" }
                  }
                },
                {
                  "id": "<ID_14>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p>Years expertise</p>",
                    "typography_typography": "globals/typography?id=g-body",
                    "typography_font_size": { "unit": "px", "size": 14 },
                    "text_color": "rgba(26,26,28,0.6)"
                  }
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

Then inside the stats inner section's `elements` array, repeat the column pattern three more times with the values:
- col 2: `800+` / `Adaptations`
- col 3: `500+` / `DSO offices`
- col 4: `0` / `Regulatory barriers` — and remove the `border_width` right=1 on this final column.

- [ ] **Step 3: Validate JSON parses**

```bash
node -e "JSON.parse(require('fs').readFileSync('wp-build/sections/02-problem.json','utf8'))"
```

- [ ] **Step 4: Commit**

```bash
git add wp-build/sections/02-problem.json
git commit -m "feat(problem): author Problem+Scope merged section"
```

---

## Task 7: Build Proof section JSON artifact (dark)

**Files:**
- Create: `wp-build/sections/03-proof.json`

**Context:** DARK section (graphite background, bone text). Section label → large H2 → 2-col (50/50): left = 3 stacked Fraunces-italic quote blocks, right = one editorial portrait image. Followed by `bone/10` hairline and a caption row with `FEATURED IN` + publication names.

- [ ] **Step 1: Generate IDs**

```bash
node -e "for (let i = 0; i < 20; i++) console.log(require('crypto').randomBytes(4).toString('hex').slice(0,7))"
```

- [ ] **Step 2: Write the section JSON**

Create `wp-build/sections/03-proof.json`:

```json
{
  "id": "<ID_1>",
  "elType": "section",
  "settings": {
    "content_width": { "unit": "px", "size": 1200 },
    "background_background": "classic",
    "background_color": "var(--e-global-color-g-graphite)",
    "padding": { "unit": "rem", "top": "10", "right": "2", "bottom": "10", "left": "2" },
    "padding_mobile": { "unit": "rem", "top": "5", "right": "1.25", "bottom": "5", "left": "1.25" }
  },
  "elements": [
    {
      "id": "<ID_2>",
      "elType": "column",
      "settings": { "_column_size": 100 },
      "elements": [
        {
          "id": "<ID_3>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "02 — Proof",
            "header_size": "div",
            "typography_typography": "custom",
            "typography_font_family": "Inter",
            "typography_font_size": { "unit": "px", "size": 12 },
            "typography_font_weight": "500",
            "typography_letter_spacing": { "unit": "px", "size": 2.6 },
            "typography_text_transform": "uppercase",
            "title_color": "rgba(243,238,229,0.55)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "2", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_4>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "Why dental laboratories trust us.",
            "header_size": "h2",
            "typography_typography": "globals/typography?id=g-heading",
            "typography_font_size": { "unit": "rem", "size": 3 },
            "typography_font_size_mobile": { "unit": "rem", "size": 2 },
            "typography_font_weight": "400",
            "typography_line_height": { "unit": "em", "size": 1.15 },
            "title_color": "var(--e-global-color-g-bone)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "4", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_5>",
          "elType": "section",
          "isInner": true,
          "settings": { "structure": "22", "gap": "extended" },
          "elements": [
            {
              "id": "<ID_6>",
              "elType": "column",
              "settings": { "_column_size": 50 },
              "elements": [
                {
                  "id": "<ID_7>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p style=\"font-style:italic\">\"Placeholder quote from a dental authority figure, set in Fraunces italic — about twenty words long, understating the point gracefully.\"</p><p>— Dr. Placeholder Name, Institution</p>",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "px", "size": 20 },
                    "typography_line_height": { "unit": "em", "size": 1.5 },
                    "text_color": "var(--e-global-color-g-bone)",
                    "_margin": { "unit": "rem", "top": "0", "bottom": "3", "left": "0", "right": "0" }
                  }
                },
                {
                  "id": "<ID_8>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p style=\"font-style:italic\">\"Second short quote in the same treatment — concise, confident, attributed below.\"</p><p>— Placeholder Name, DSO Partner</p>",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "px", "size": 20 },
                    "typography_line_height": { "unit": "em", "size": 1.5 },
                    "text_color": "var(--e-global-color-g-bone)",
                    "_margin": { "unit": "rem", "top": "0", "bottom": "3", "left": "0", "right": "0" }
                  }
                },
                {
                  "id": "<ID_9>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p style=\"font-style:italic\">\"Third short quote — same rhythm, different voice.\"</p><p>— Placeholder Name, Industry Group</p>",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "px", "size": 20 },
                    "typography_line_height": { "unit": "em", "size": 1.5 },
                    "text_color": "var(--e-global-color-g-bone)"
                  }
                }
              ]
            },
            {
              "id": "<ID_10>",
              "elType": "column",
              "settings": { "_column_size": 50 },
              "elements": [
                {
                  "id": "<ID_11>",
                  "elType": "widget",
                  "widgetType": "image",
                  "settings": {
                    "image": { "url": "PLACEHOLDER_PROOF_IMAGE_URL", "id": 0 },
                    "image_size": "full",
                    "width": { "unit": "%", "size": 100 },
                    "height": { "unit": "vh", "size": 65 },
                    "object-fit": "cover",
                    "css_filters_css_filter": "custom",
                    "css_filters_saturate": { "unit": "%", "size": 45 }
                  }
                }
              ]
            }
          ]
        },
        {
          "id": "<ID_12>",
          "elType": "widget",
          "widgetType": "divider",
          "settings": {
            "color": "rgba(243,238,229,0.1)",
            "weight": { "unit": "px", "size": 1 },
            "width": { "unit": "%", "size": 100 },
            "_margin": { "unit": "rem", "top": "5", "bottom": "2.5", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_13>",
          "elType": "widget",
          "widgetType": "text-editor",
          "settings": {
            "editor": "<p><strong style=\"letter-spacing:0.16em;text-transform:uppercase;font-size:12px;color:rgba(243,238,229,0.55)\">Featured in</strong>&nbsp;&nbsp;Journal of Prosthodontics · American Dental Association · DSO Review</p>",
            "typography_typography": "globals/typography?id=g-body",
            "typography_font_size": { "unit": "px", "size": 14 },
            "text_color": "rgba(243,238,229,0.7)"
          }
        }
      ]
    }
  ]
}
```

Replace `<ID_N>` with unique hex IDs. `PLACEHOLDER_PROOF_IMAGE_URL` gets swapped in Task 10.

- [ ] **Step 3: Validate JSON parses**

```bash
node -e "JSON.parse(require('fs').readFileSync('wp-build/sections/03-proof.json','utf8'))"
```

- [ ] **Step 4: Commit**

```bash
git add wp-build/sections/03-proof.json
git commit -m "feat(proof): author Proof dark section"
```

---

## Task 8: Build DSO Case section JSON artifact

**Files:**
- Create: `wp-build/sections/04-dso-case.json`

**Context:** LIGHT section. Section label → centered H2 "Built for scale." → short centered body paragraph → thin rule → 4-col metrics row (`3x` / `$0` / `24 / 7` / `∞`) → thin rule → caption link "Request full case study →".

- [ ] **Step 1: Generate IDs**

```bash
node -e "for (let i = 0; i < 20; i++) console.log(require('crypto').randomBytes(4).toString('hex').slice(0,7))"
```

- [ ] **Step 2: Write the section JSON**

Create `wp-build/sections/04-dso-case.json`:

```json
{
  "id": "<ID_1>",
  "elType": "section",
  "settings": {
    "content_width": { "unit": "px", "size": 1200 },
    "background_background": "classic",
    "background_color": "var(--e-global-color-g-bone)",
    "padding": { "unit": "rem", "top": "8", "right": "2", "bottom": "8", "left": "2" },
    "padding_mobile": { "unit": "rem", "top": "4", "right": "1.25", "bottom": "4", "left": "1.25" }
  },
  "elements": [
    {
      "id": "<ID_2>",
      "elType": "column",
      "settings": { "_column_size": 100 },
      "elements": [
        {
          "id": "<ID_3>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "03 — The DSO Case",
            "header_size": "div",
            "align": "center",
            "typography_typography": "custom",
            "typography_font_family": "Inter",
            "typography_font_size": { "unit": "px", "size": 12 },
            "typography_font_weight": "500",
            "typography_letter_spacing": { "unit": "px", "size": 2.6 },
            "typography_text_transform": "uppercase",
            "title_color": "rgba(26,26,28,0.55)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "1.5", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_4>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "Built for scale.",
            "header_size": "h2",
            "align": "center",
            "typography_typography": "globals/typography?id=g-heading",
            "typography_font_size": { "unit": "rem", "size": 3 },
            "typography_font_size_mobile": { "unit": "rem", "size": 2 },
            "typography_font_weight": "400",
            "typography_line_height": { "unit": "em", "size": 1.15 },
            "title_color": "var(--e-global-color-g-graphite)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "2", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_5>",
          "elType": "widget",
          "widgetType": "text-editor",
          "settings": {
            "editor": "<p style=\"text-align:center;max-width:640px;margin:0 auto\">Four decades of laboratory expertise, compiled into a humanoid that deploys to any DSO operatory in the country — without a single regulatory boundary crossed.</p>",
            "typography_typography": "globals/typography?id=g-body",
            "typography_font_size": { "unit": "px", "size": 17 },
            "typography_line_height": { "unit": "em", "size": 1.6 },
            "text_color": "rgba(26,26,28,0.85)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "4", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_6>",
          "elType": "widget",
          "widgetType": "divider",
          "settings": {
            "color": "rgba(26,26,28,0.1)",
            "weight": { "unit": "px", "size": 1 },
            "width": { "unit": "%", "size": 100 },
            "_margin": { "unit": "rem", "top": "0", "bottom": "2.5", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_7>",
          "elType": "section",
          "isInner": true,
          "settings": { "structure": "41", "gap": "no" },
          "elements": [
            {
              "id": "<ID_8>",
              "elType": "column",
              "settings": {
                "_column_size": 25,
                "border_border": "solid",
                "border_width": { "unit": "px", "top": "0", "right": "1", "bottom": "0", "left": "0" },
                "border_color": "rgba(26,26,28,0.1)",
                "padding": { "unit": "rem", "top": "0", "right": "1", "bottom": "0", "left": "1" },
                "align": "center"
              },
              "elements": [
                {
                  "id": "<ID_9>",
                  "elType": "widget",
                  "widgetType": "heading",
                  "settings": {
                    "title": "3x",
                    "header_size": "div",
                    "align": "center",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "rem", "size": 3.5 },
                    "typography_font_weight": "300",
                    "title_color": "var(--e-global-color-g-graphite)",
                    "_margin": { "unit": "rem", "top": "0", "bottom": "0.5", "left": "0", "right": "0" }
                  }
                },
                {
                  "id": "<ID_10>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p style=\"text-align:center\">Cases per day</p>",
                    "typography_typography": "globals/typography?id=g-body",
                    "typography_font_size": { "unit": "px", "size": 14 },
                    "text_color": "rgba(26,26,28,0.6)"
                  }
                }
              ]
            },
            {
              "id": "<ID_11>",
              "elType": "column",
              "settings": {
                "_column_size": 25,
                "border_border": "solid",
                "border_width": { "unit": "px", "top": "0", "right": "1", "bottom": "0", "left": "0" },
                "border_color": "rgba(26,26,28,0.1)",
                "padding": { "unit": "rem", "top": "0", "right": "1", "bottom": "0", "left": "1" },
                "align": "center"
              },
              "elements": [
                {
                  "id": "<ID_12>",
                  "elType": "widget",
                  "widgetType": "heading",
                  "settings": {
                    "title": "$0",
                    "header_size": "div",
                    "align": "center",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "rem", "size": 3.5 },
                    "typography_font_weight": "300",
                    "title_color": "var(--e-global-color-g-graphite)",
                    "_margin": { "unit": "rem", "top": "0", "bottom": "0.5", "left": "0", "right": "0" }
                  }
                },
                {
                  "id": "<ID_13>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p style=\"text-align:center\">Regulatory overhead</p>",
                    "typography_typography": "globals/typography?id=g-body",
                    "typography_font_size": { "unit": "px", "size": 14 },
                    "text_color": "rgba(26,26,28,0.6)"
                  }
                }
              ]
            },
            {
              "id": "<ID_14>",
              "elType": "column",
              "settings": {
                "_column_size": 25,
                "border_border": "solid",
                "border_width": { "unit": "px", "top": "0", "right": "1", "bottom": "0", "left": "0" },
                "border_color": "rgba(26,26,28,0.1)",
                "padding": { "unit": "rem", "top": "0", "right": "1", "bottom": "0", "left": "1" },
                "align": "center"
              },
              "elements": [
                {
                  "id": "<ID_15>",
                  "elType": "widget",
                  "widgetType": "heading",
                  "settings": {
                    "title": "24 / 7",
                    "header_size": "div",
                    "align": "center",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "rem", "size": 3.5 },
                    "typography_font_weight": "300",
                    "title_color": "var(--e-global-color-g-graphite)",
                    "_margin": { "unit": "rem", "top": "0", "bottom": "0.5", "left": "0", "right": "0" }
                  }
                },
                {
                  "id": "<ID_16>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p style=\"text-align:center\">Availability</p>",
                    "typography_typography": "globals/typography?id=g-body",
                    "typography_font_size": { "unit": "px", "size": 14 },
                    "text_color": "rgba(26,26,28,0.6)"
                  }
                }
              ]
            },
            {
              "id": "<ID_17>",
              "elType": "column",
              "settings": {
                "_column_size": 25,
                "padding": { "unit": "rem", "top": "0", "right": "1", "bottom": "0", "left": "1" },
                "align": "center"
              },
              "elements": [
                {
                  "id": "<ID_18>",
                  "elType": "widget",
                  "widgetType": "heading",
                  "settings": {
                    "title": "∞",
                    "header_size": "div",
                    "align": "center",
                    "typography_typography": "globals/typography?id=g-heading",
                    "typography_font_size": { "unit": "rem", "size": 3.5 },
                    "typography_font_weight": "300",
                    "title_color": "var(--e-global-color-g-graphite)",
                    "_margin": { "unit": "rem", "top": "0", "bottom": "0.5", "left": "0", "right": "0" }
                  }
                },
                {
                  "id": "<ID_19>",
                  "elType": "widget",
                  "widgetType": "text-editor",
                  "settings": {
                    "editor": "<p style=\"text-align:center\">Capacity</p>",
                    "typography_typography": "globals/typography?id=g-body",
                    "typography_font_size": { "unit": "px", "size": 14 },
                    "text_color": "rgba(26,26,28,0.6)"
                  }
                }
              ]
            }
          ]
        },
        {
          "id": "<ID_20>",
          "elType": "widget",
          "widgetType": "divider",
          "settings": {
            "color": "rgba(26,26,28,0.1)",
            "weight": { "unit": "px", "size": 1 },
            "width": { "unit": "%", "size": 100 },
            "_margin": { "unit": "rem", "top": "2.5", "bottom": "1.5", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_21>",
          "elType": "widget",
          "widgetType": "text-editor",
          "settings": {
            "editor": "<p style=\"text-align:center\">Request full case study →</p>",
            "typography_typography": "globals/typography?id=g-body",
            "typography_font_size": { "unit": "px", "size": 14 },
            "text_color": "rgba(26,26,28,0.6)",
            "_css_classes": "ap-link-terracotta"
          }
        }
      ]
    }
  ]
}
```

Note this section uses 21 IDs — rerun the ID generator with `i < 21` if needed.

- [ ] **Step 3: Validate JSON parses**

```bash
node -e "JSON.parse(require('fs').readFileSync('wp-build/sections/04-dso-case.json','utf8'))"
```

- [ ] **Step 4: Commit**

```bash
git add wp-build/sections/04-dso-case.json
git commit -m "feat(dso): author DSO Case section"
```

---

## Task 9: Build CTA section JSON artifact (dark bookend)

**Files:**
- Create: `wp-build/sections/05-cta.json`

**Context:** DARK section (graphite bg). Full-viewport, centered contents. Small label `"— close —"` → H2 `"Partner with us."` → one-line body `"Pioneering dental automation for the next decade."` → slate CTA button → tiny caption `"info@calldental.ai"`. Padding larger than other sections to give the bookend breathing room.

- [ ] **Step 1: Generate IDs**

```bash
node -e "for (let i = 0; i < 12; i++) console.log(require('crypto').randomBytes(4).toString('hex').slice(0,7))"
```

- [ ] **Step 2: Write the section JSON**

Create `wp-build/sections/05-cta.json`:

```json
{
  "id": "<ID_1>",
  "elType": "section",
  "settings": {
    "content_width": { "unit": "px", "size": 1200 },
    "background_background": "classic",
    "background_color": "var(--e-global-color-g-graphite)",
    "padding": { "unit": "rem", "top": "12", "right": "2", "bottom": "12", "left": "2" },
    "padding_mobile": { "unit": "rem", "top": "6", "right": "1.25", "bottom": "6", "left": "1.25" },
    "min_height": { "unit": "vh", "size": 70 },
    "content_position": "middle"
  },
  "elements": [
    {
      "id": "<ID_2>",
      "elType": "column",
      "settings": { "_column_size": 100, "align": "center" },
      "elements": [
        {
          "id": "<ID_3>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "— close —",
            "header_size": "div",
            "align": "center",
            "typography_typography": "custom",
            "typography_font_family": "Inter",
            "typography_font_size": { "unit": "px", "size": 12 },
            "typography_font_weight": "500",
            "typography_letter_spacing": { "unit": "px", "size": 2.6 },
            "typography_text_transform": "uppercase",
            "title_color": "rgba(243,238,229,0.55)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "2", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_4>",
          "elType": "widget",
          "widgetType": "heading",
          "settings": {
            "title": "Partner with us.",
            "header_size": "h2",
            "align": "center",
            "typography_typography": "globals/typography?id=g-heading",
            "typography_font_size": { "unit": "rem", "size": 4 },
            "typography_font_size_mobile": { "unit": "rem", "size": 2.5 },
            "typography_font_weight": "300",
            "typography_line_height": { "unit": "em", "size": 1.1 },
            "title_color": "var(--e-global-color-g-bone)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "1.5", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_5>",
          "elType": "widget",
          "widgetType": "text-editor",
          "settings": {
            "editor": "<p style=\"text-align:center\">Pioneering dental automation for the next decade.</p>",
            "typography_typography": "globals/typography?id=g-body",
            "typography_font_size": { "unit": "px", "size": 17 },
            "text_color": "rgba(243,238,229,0.75)",
            "_margin": { "unit": "rem", "top": "0", "bottom": "3", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_6>",
          "elType": "widget",
          "widgetType": "button",
          "settings": {
            "text": "Start the conversation →",
            "link": { "url": "mailto:info@calldental.ai", "is_external": "", "nofollow": "" },
            "align": "center",
            "background_color": "var(--e-global-color-g-slate)",
            "button_text_color": "var(--e-global-color-g-bone)",
            "hover_background_color": "var(--e-global-color-g-terracotta)",
            "border_radius": { "unit": "px", "top": "2", "right": "2", "bottom": "2", "left": "2", "isLinked": true },
            "typography_typography": "globals/typography?id=g-body",
            "typography_font_weight": "500",
            "typography_letter_spacing": { "unit": "px", "size": 0.4 },
            "text_padding": { "unit": "rem", "top": "1.1", "right": "1.75", "bottom": "1.1", "left": "1.75" },
            "_margin": { "unit": "rem", "top": "0", "bottom": "3", "left": "0", "right": "0" }
          }
        },
        {
          "id": "<ID_7>",
          "elType": "widget",
          "widgetType": "text-editor",
          "settings": {
            "editor": "<p style=\"text-align:center\">info@calldental.ai</p>",
            "typography_typography": "globals/typography?id=g-body",
            "typography_font_size": { "unit": "px", "size": 14 },
            "text_color": "rgba(243,238,229,0.55)"
          }
        }
      ]
    }
  ]
}
```

- [ ] **Step 3: Validate JSON parses**

```bash
node -e "JSON.parse(require('fs').readFileSync('wp-build/sections/05-cta.json','utf8'))"
```

- [ ] **Step 4: Commit**

```bash
git add wp-build/sections/05-cta.json
git commit -m "feat(cta): author CTA dark bookend section"
```

---

## Task 10: Upload placeholder images, assemble full page JSON, push via MCP

**Files:**
- Create: `wp-build/home-elementor.json`
- Create: `wp-build/assemble.mjs` (small Node helper)
- Modify: `wp-build/sections/01-hero.json`, `wp-build/sections/03-proof.json` (replace placeholder URLs with real Media IDs)

**Context:** We have 5 sections as independent JSON files. This task uploads 2 placeholder editorial images to WP Media Library, patches those Media URL+ID pairs into sections 1 and 3, concatenates all 5 section JSONs into one array (the shape Elementor stores in `_elementor_data`), writes the assembled result to `wp-build/home-elementor.json`, and pushes it via `update_page_from_file`.

- [ ] **Step 1: Source placeholder images**

Use the user's existing Media Library if editorial photos are already uploaded — ask first. Otherwise, download two licensed placeholder images into `wp-build/assets/`:

- `wp-build/assets/hero-placeholder.jpg` — warm-tone editorial photograph, ~1200×1600px portrait orientation (craft / hands / tools)
- `wp-build/assets/proof-placeholder.jpg` — editorial portrait, ~1200×1500px

Licensed sources: Unsplash API (free tier, attribution required in footer) or a client-supplied stock. Record source URLs and licenses in `wp-build/assets/CREDITS.md`.

- [ ] **Step 2: Upload images to WP Media Library via MCP**

```
mcp__apical-wordpress__upload_media { file_path: "wp-build/assets/hero-placeholder.jpg", alt_text: "Craftsman's hand holding dental instrument" }
→ returns { id: 123, url: "https://.../hero-placeholder.jpg" }

mcp__apical-wordpress__upload_media { file_path: "wp-build/assets/proof-placeholder.jpg", alt_text: "Editorial portrait" }
→ returns { id: 124, url: "https://.../proof-placeholder.jpg" }
```

(Exact WP MCP tool name resolves after restart — `wp_upload_media`, `create_media`, or similar. If no upload tool exists, fall back to uploading manually through WP Admin → Media, then reading the Media IDs via `wp_list_media`.)

- [ ] **Step 3: Patch Media IDs into hero and proof JSON**

Open `wp-build/sections/01-hero.json` — find `"image": { "url": "PLACEHOLDER_HERO_IMAGE_URL", "id": 0 }` — replace `url` + `id` with the values returned from Step 2.

Same for `wp-build/sections/03-proof.json` on the `"image"` widget.

- [ ] **Step 4: Write the assembly helper**

Create `wp-build/assemble.mjs`:

```js
import { readFileSync, writeFileSync } from 'node:fs';

const sections = [
  'sections/01-hero.json',
  'sections/02-problem.json',
  'sections/03-proof.json',
  'sections/04-dso-case.json',
  'sections/05-cta.json',
];

const pageData = sections.map((path) =>
  JSON.parse(readFileSync(new URL(`./${path}`, import.meta.url), 'utf8'))
);

writeFileSync(
  new URL('./home-elementor.json', import.meta.url),
  JSON.stringify(pageData, null, 2)
);

console.log(`Assembled ${sections.length} sections into home-elementor.json`);
```

- [ ] **Step 5: Run the assembly script**

```bash
cd wp-build && node assemble.mjs
```

Expected output: `Assembled 5 sections into home-elementor.json`.
Verify the file opens: `node -e "console.log(JSON.parse(require('fs').readFileSync('wp-build/home-elementor.json','utf8')).length)"` → `5`.

- [ ] **Step 6: Push to the live homepage via MCP**

```
mcp__apical-elementor__update_page_from_file { page_id: HOME_PAGE_ID, file_path: "wp-build/home-elementor.json" }
```

Expected: MCP returns success + the updated page ID. Any error → capture the message, compare against `wp-build/template-reference.json` to spot structural mismatches (missing `elType`, wrong settings shape), fix, re-push.

- [ ] **Step 7: Flush Elementor CSS cache**

```
mcp__apical-wordpress__update_option { option_name: "elementor_cache_bust", value: String(Date.now()) }
```

If no cache-flush option tool exists, navigate to any admin URL once via Playwright (the admin load regenerates CSS on-demand).

- [ ] **Step 8: Commit the assembled page**

```bash
git add wp-build/home-elementor.json wp-build/assemble.mjs wp-build/sections/01-hero.json wp-build/sections/03-proof.json wp-build/assets/CREDITS.md
git commit -m "feat: assemble and push homepage to WordPress"
```

---

## Task 11: Verify at 1440 / 768 / 390 with Playwright and diff vs baseline

**Files:**
- Create: `wp-build/verify/screenshots/after/home-1440.png`
- Create: `wp-build/verify/screenshots/after/home-768.png`
- Create: `wp-build/verify/screenshots/after/home-390.png`
- Create: `wp-build/verify/playwright-verify.mjs` (optional headless run script)

**Context:** Visual verification is the success test for this plan. We capture the post-push state at the same three breakpoints as Task 2, assert key content is present, and produce a simple side-by-side report.

- [ ] **Step 1: Navigate to the updated home**

```
mcp__playwright__browser_navigate { url: "https://1.josh.wpfarmpowered.com/apicaldental/" }
mcp__playwright__browser_wait_for { text: "Human expertise." }
```

If the wait times out, the hero didn't render — inspect with `browser_snapshot` and resolve before continuing.

- [ ] **Step 2: Capture 1440 / 768 / 390 after-screenshots**

```
mcp__playwright__browser_resize { width: 1440, height: 900 }
mcp__playwright__browser_take_screenshot { fullPage: true, filename: "wp-build/verify/screenshots/after/home-1440.png" }

mcp__playwright__browser_resize { width: 768, height: 1024 }
mcp__playwright__browser_take_screenshot { fullPage: true, filename: "wp-build/verify/screenshots/after/home-768.png" }

mcp__playwright__browser_resize { width: 390, height: 844 }
mcp__playwright__browser_take_screenshot { fullPage: true, filename: "wp-build/verify/screenshots/after/home-390.png" }
```

- [ ] **Step 3: Assert content presence via browser_evaluate**

```js
() => {
  const text = document.body.innerText;
  return {
    hasHero: text.includes('Human expertise.') && text.includes('Robotic'),
    hasProblemLabel: text.includes('01 — The Problem'),
    hasProofLabel: text.includes('02 — Proof'),
    hasDsoLabel: text.includes('03 — The DSO Case'),
    hasCta: text.includes('Partner with us.') && text.includes('Start the conversation'),
    hasEmail: text.includes('info@calldental.ai'),
    fontsLoaded: [...document.fonts].some(f => f.family.includes('Fraunces')) &&
                 [...document.fonts].some(f => f.family.includes('Inter')),
  };
}
```

Expected: every key returns `true`. Any `false` → inspect that section's JSON for text mismatch or widget missing.

- [ ] **Step 4: Assert palette tokens are the expected hex values**

```js
() => {
  const s = getComputedStyle(document.documentElement);
  return {
    graphite:   s.getPropertyValue('--e-global-color-g-graphite').trim(),
    bone:       s.getPropertyValue('--e-global-color-g-bone').trim(),
    terracotta: s.getPropertyValue('--e-global-color-g-terracotta').trim(),
    slate:      s.getPropertyValue('--e-global-color-g-slate').trim(),
  };
}
```

Expected return:
```json
{ "graphite": "#1A1A1C", "bone": "#F3EEE5", "terracotta": "#B85C3C", "slate": "#2F4858" }
```

If any empty → globals were not written; return to Task 4 Step 2.

- [ ] **Step 5: Assert NO legacy accent colors appear in computed styles**

```js
() => {
  const banned = ['#5EAFC5', '#6DB89B', '#B8A078', 'cyan', 'mint', 'gold'];
  const offenders = [];
  document.querySelectorAll('*').forEach(el => {
    const cs = getComputedStyle(el);
    const bg = cs.backgroundColor;
    const fg = cs.color;
    const bd = cs.borderColor;
    banned.forEach(b => {
      if ([bg, fg, bd].some(v => v.toLowerCase().includes(b.toLowerCase()))) {
        offenders.push({ tag: el.tagName, class: el.className, bg, fg, bd });
      }
    });
  });
  return offenders.slice(0, 10);
}
```

Expected: `[]`. Any entries = residual old-palette CSS — trace source (likely a leftover widget in the unchanged template that wasn't replaced). Re-push the assembled page.

- [ ] **Step 6: Assert no legacy motion libraries are loaded**

```js
() => {
  const scripts = [...document.scripts].map(s => s.src);
  const banned = ['gsap', 'lenis', 'framer-motion', 'ScrollTrigger'];
  const found = scripts.filter(src => banned.some(b => src.toLowerCase().includes(b.toLowerCase())));
  return { globalsOk: !window.gsap && !window.Lenis, bannedScripts: found };
}
```

Expected: `{ globalsOk: true, bannedScripts: [] }`. Elementor ships its own waypoints; GSAP/Lenis should not appear unless a legacy theme file is re-injecting them. If found → disable the offending theme script via the WP MCP (`mcp__apical-wordpress__update_theme_option` or equivalent) and re-run.

- [ ] **Step 7: Commit after-screenshots and generate diff report**

```bash
git add wp-build/verify/screenshots/after/
git commit -m "test: verify homepage redesign at 1440/768/390"
```

Then produce a before/after report as `wp-build/verify/REPORT.md` containing:
- Live URL
- Three paired before/after image references (markdown image tags pointing to the PNGs)
- Result table for Steps 3, 4, 5 assertions (✓ / ✗)
- Links to the content-TODO list (Task 12)

---

## Task 12: Write the client content TODO and final report

**Files:**
- Create: `docs/client-handoff/content-todo.md`
- Create: `wp-build/verify/REPORT.md` (if not already done in Task 11 Step 6)

**Context:** The homepage is live with placeholder quotes, images, and numbers. The client needs a short, unambiguous list of what to replace and where.

- [ ] **Step 1: Write the content TODO**

Create `docs/client-handoff/content-todo.md`:

```markdown
# Homepage content TODO — for client

The new homepage is live at https://1.josh.wpfarmpowered.com/apicaldental/. It uses placeholder content in six spots. To replace any of them, open WP Admin → Pages → Home → Edit with Elementor, click the relevant widget, and replace the content.

## 1. Hero photograph
- **Where:** Hero section, right column (image widget)
- **Current:** placeholder editorial image
- **Needed:** portrait-orientation photograph, warm tones, editorial feel (craftsman / robot-hand / lab imagery). Minimum 1200×1600px.

## 2. Proof section portrait
- **Where:** Proof (dark) section, right column (image widget)
- **Current:** placeholder editorial portrait
- **Needed:** portrait-orientation photograph suitable for monochrome/desaturated treatment. Minimum 1200×1500px.

## 3. Three attributed quotes (Proof section)
- **Where:** Proof section, left column, three text blocks
- **Current:** "Placeholder quote from a dental authority figure..." etc.
- **Needed:** three short italic-styled quotes (~20 words each) from real doctors / DSO partners / industry figures, each followed by "— Name, Affiliation" on its own line.

## 4. FEATURED IN publication list
- **Where:** Proof section, bottom row
- **Current:** "Journal of Prosthodontics · American Dental Association · DSO Review"
- **Needed:** 3–6 real publications or organizations, separated by " · ".

## 5. DSO Case metrics
- **Where:** DSO Case section, 4-column metrics row
- **Current:** 3x / $0 / 24/7 / ∞
- **Needed:** real numbers or confirmation that the placeholders stand.

## 6. CTA email and phone
- **Where:** CTA section (dark bookend), bottom line
- **Current:** "info@calldental.ai"
- **Needed:** confirm email + add phone number if desired.
```

- [ ] **Step 2: Write the final report**

Create or update `wp-build/verify/REPORT.md`:

```markdown
# Homepage Minimal Redesign — Delivery Report

**Live URL:** https://1.josh.wpfarmpowered.com/apicaldental/
**Spec:** docs/superpowers/specs/2026-04-24-homepage-minimal-redesign-design.md
**Plan:** docs/superpowers/plans/2026-04-24-homepage-minimal-redesign.md
**Delivered:** YYYY-MM-DD

## Before / After

| Breakpoint | Before | After |
|---|---|---|
| 1440 | `verify/screenshots/before/home-1440.png` | `verify/screenshots/after/home-1440.png` |
| 768  | `verify/screenshots/before/home-768.png`  | `verify/screenshots/after/home-768.png`  |
| 390  | `verify/screenshots/before/home-390.png`  | `verify/screenshots/after/home-390.png`  |

## Success criteria (from spec §12)

- [ ] Five sections render at 1440 / 768 / 390 matching wireframes
- [ ] Palette audit: only the 4 global tokens present (graphite / bone / terracotta / slate)
- [ ] Motion audit: no GSAP / Lenis / tickers — only fade-in
- [ ] Lighthouse Performance ≥ 90 (run mobile & desktop)
- [ ] Client sign-off on the minimal/clean read

## Content handoff

See `docs/client-handoff/content-todo.md` for the six placeholders awaiting client content.

## Rollback

Original page data snapshot saved at `wp-build/template-reference.json`. To restore:
`mcp__apical-elementor__update_page_from_file { page_id: HOME_PAGE_ID, file_path: "wp-build/template-reference.json" }`
```

- [ ] **Step 3: Run Lighthouse against the live URL**

```
mcp__playwright__browser_navigate { url: "https://pagespeed.web.dev/analysis?url=https://1.josh.wpfarmpowered.com/apicaldental/" }
```

Wait for scores, record them into the REPORT's success-criteria table.

- [ ] **Step 4: Final commit**

```bash
git add docs/client-handoff/content-todo.md wp-build/verify/REPORT.md
git commit -m "docs: homepage redesign delivery report and content TODO"
```

- [ ] **Step 5: Summarize to user**

Report back with: live URL, the 3 after-screenshots, the assertion-table from Task 11, and a pointer to `docs/client-handoff/content-todo.md`. Ask whether to begin Phase 2 (interior pages) or pause for client review.

---

## Self-Review Notes

**Spec coverage:**
- Palette (§2) → Task 4 registers all 4 global colors
- Typography (§3) → Task 4 registers Fraunces/Inter; per-widget type settings in Tasks 5–9
- Section rhythm L·L·D·L·D (§4) → Task 5 (L), 6 (L), 7 (D), 8 (L), 9 (D)
- Grid/spacing (§5) → padding + content_width declared in each section's settings
- Wireframes (§6) → one task per section (5–9)
- Motion (§7) → Elementor motion effects are disabled by default on stock widgets; the approved fade-in is a per-widget "Entrance Animation" setting; noted in the REPORT as zero-motion-by-default
- Responsive (§8) → each section declares `padding_tablet` / `padding_mobile` + `typography_font_size_tablet/mobile`
- Accessibility (§9) → palette contrast proven in spec; focus ring convention inherits from Elementor defaults (noted as acceptable per AA check in spec)
- WP/Elementor authoring model (§10) → Tasks 3, 4, 10
- Content TODO (§14) → Task 12 produces the client handoff

**Placeholder scan:** The plan contains intentional placeholder IDs (`<ID_N>`) with a clear generation step, and intentional `PLACEHOLDER_*_IMAGE_URL` tokens replaced in Task 10. No unresolved TBDs.

**Type consistency:** Global color tokens are consistently `g-graphite` / `g-bone` / `g-terracotta` / `g-slate` across Task 4 definition and Tasks 5–9 references. Global typography tokens are consistently `g-heading` / `g-body`.
