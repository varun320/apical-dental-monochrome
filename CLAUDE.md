# CLAUDE.md

In all interactions and commit messages, be extremely concise and sacrifice grammar for the sake of concision.
This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Hand-authored Elementor `_elementor_data` JSON for the **Apical Dental** marketing site, deployed to a hosted WordPress install at `https://1.josh.wpfarmpowered.com/apicaldental`. The Next.js prototype that previously lived in `src/` has been removed — WordPress is the sole deliverable.

No backend code, no tests, no CI gates. Feedback loop is deploy + WP page render.

## WordPress / Elementor build pipeline (`wp-build/`)

### Layout
- `wp-build/sections/00-…08-…json` — ordered section payloads for the home page (bone palette `#F3EEE5`, the version published on the live site). `assemble.mjs` concatenates them into `home-elementor.json` (+ a compact single-line `.txt`); ids are deduped on assembly.
- `wp-build/pages/` — interior pages (technology, proof, for-dsos, contact). Each has a dedicated builder (`build-technology.mjs`, `build-proof.mjs`, `build-fordsos.mjs`, `build-contact.mjs`) that emits its own `<slug>.json`. Layouts differ per page (editorial step-list, big-stat case studies, 4-pillar grid + timeline, asymmetric concierge cards). `escape-pages.mjs` produces `*.escaped.txt` (the JSON-escaped form WordPress stores in `_elementor_data`). `push-pages.mjs` PUTs all four via WP REST when `WP_USER` + `WP_APP_PASSWORD` are set.
- Live page IDs: home `12`, technology `20`, proof `21`, for-dsos `22`, contact `23` — see `wp-build/page-meta.json`.
- `wp-build/delete-v2-pages.mjs` — one-shot teardown for the white-palette v2 draft pages (IDs 36–40). v1 IDs are explicitly refused. Supports `--dry-run` and `--trash`.

### Deploy
- `WP_USER` + `WP_APP_PASSWORD` env vars (WP admin → Users → Profile → Application Passwords) — required.
- WP MCP servers (`apical-wordpress`, `apical-elementor`) are wired for read/inspection and updates; pretty permalinks are required (Plain permalinks 401 because Apache strips the Authorization header).

### Working in `wp-build/`
- Edit a section JSON → run `assemble.mjs` → for interior pages run `build-interior.mjs` then `escape-pages.mjs` → push via WP REST. Don't hand-edit assembled or escaped outputs.
- The site is served from a `/apicaldental` subdirectory; nav links must be `href="/apicaldental/..."` (root-relative `href="/..."` will break).
- Element ids must be unique across the page.
- Elementor caches aggressively — verified live changes may need a cache flush before they render.
- All scripts are standalone Node ESM (`node:fs`, `node:path` only). No `package.json` / `node_modules`.

## Plans

Active design plans and specs live in `docs/superpowers/plans/` and `docs/superpowers/specs/` (dated `YYYY-MM-DD-*.md`). Read the latest before starting visual rework.
