# Apical Dental Light Theme Rework

> **For agentic workers:** Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Rework the site to a full light theme (dark heroes/CTA only), add duotone dental SVG graphics, and create a hero scanning animation.

**Architecture:** Light backgrounds (#FFFFFF/#F1F5F9) for all content sections, dark void preserved for heroes and CTA. Duotone dental SVGs (cyan+mint) as section decorators and icons. GSAP/CSS hero animation on home page — laser scanning a tooth outline.

**Tech Stack:** Next.js, Tailwind CSS v4, GSAP, SVG, React

---

### Task 1: Design System — Light Theme Tokens + Global Styles

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Update CSS custom properties for light-first approach**

Add new light theme tokens and update body defaults:

```css
/* Add to :root */
--light-bg-alt: #FFFFFF;
--light-subtle: #F8FAFC;

/* Update body in @layer base to light default */
body {
  @apply bg-light-bg text-light-text font-body;
}
```

Update scrollbar and selection colors for light theme. Keep dark section classes available via utility classes.

- [ ] **Step 2: Add dark section utility class**

```css
.section-dark {
  background: var(--void);
  color: var(--white);
}
```

- [ ] **Step 3: Verify build**

Run: `npm run build`

---

### Task 2: Dental SVG Icon Components

**Files:**
- Create: `src/components/ui/dental-icons.tsx`

- [ ] **Step 1: Create duotone dental SVG components**

Build React components for: ToothIcon, MolarIcon, DentalMirrorIcon, SmileCurveIcon, JawOutlineIcon, ScannerIcon. Each uses cyan as primary fill and mint as secondary fill, with configurable size prop.

- [ ] **Step 2: Verify build**

---

### Task 3: Home Page — Hero Scanning Animation

**Files:**
- Modify: `src/components/sections/hero.tsx`

- [ ] **Step 1: Create tooth/jaw SVG outline for hero**

Inline SVG of a simplified tooth cross-section with data annotation points.

- [ ] **Step 2: Add GSAP scanning animation**

On load: a cyan laser line sweeps left-to-right across the tooth SVG. As it passes each data point, the point lights up with a scale-in + fade. After scan completes, show precision measurement labels.

- [ ] **Step 3: Verify animation works in browser**

---

### Task 4: Home Page — Content Sections to Light Theme

**Files:**
- Modify: `src/components/sections/problem.tsx`
- Modify: `src/components/sections/robot-scope.tsx`
- Modify: `src/components/sections/staged-path.tsx`
- Modify: `src/components/sections/authority.tsx`
- Modify: `src/components/sections/dso-case.tsx`
- Modify: `src/components/sections/cta.tsx`
- Modify: `src/components/ui/section-header.tsx`

- [ ] **Step 1: Convert Problem, RobotScope, StagedPath, Authority, DSOCase to light backgrounds**

Replace dark bg classes with light-bg/white. Update text colors to light-text/light-muted. Keep CTA section dark.

- [ ] **Step 2: Add dental icon decorators to sections**

Scatter duotone dental icons as subtle background elements or section accents.

- [ ] **Step 3: Update SectionHeader for light theme default**

- [ ] **Step 4: Verify all home sections in browser**

---

### Task 5: Technology Page — Light Theme + Draw Animation

**Files:**
- Modify: `src/components/sections/technology/tech-hero.tsx`
- Modify: `src/components/sections/technology/tech-how-it-works.tsx`
- Modify: `src/components/sections/technology/tech-system-breakdown.tsx`
- Modify: `src/components/sections/technology/tech-comparison.tsx`
- Modify: `src/components/sections/technology/tech-trust.tsx`

- [ ] **Step 1: Keep tech-hero dark, convert content sections to light**
- [ ] **Step 2: Add schematic self-drawing SVG animation to tech-hero on scroll-enter**
- [ ] **Step 3: Add dental icons as decorators to tech content sections**
- [ ] **Step 4: Verify in browser**

---

### Task 6: About Page — Light Theme + Floating Icons

**Files:**
- Modify: `src/components/sections/about/about-hero.tsx`
- Modify: `src/components/sections/about/about-origin.tsx`
- Modify: `src/components/sections/about/about-mission.tsx`
- Modify: `src/components/sections/about/about-timeline.tsx`
- Modify: `src/components/sections/about/about-impact.tsx`

- [ ] **Step 1: Keep about-hero dark, convert content sections to light**
- [ ] **Step 2: Add floating duotone dental icons with parallax to about-hero**
- [ ] **Step 3: Verify in browser**

---

### Task 7: DSOs Page — Light Theme + Count-Up Animation

**Files:**
- Modify: `src/components/sections/for-dsos/dso-hero.tsx`
- Modify: `src/components/sections/for-dsos/dso-roi.tsx`
- Modify: `src/components/sections/for-dsos/dso-scale.tsx`
- Modify: `src/components/sections/for-dsos/dso-partnership.tsx`
- Modify: `src/components/sections/for-dsos/dso-cta.tsx`

- [ ] **Step 1: Keep dso-hero dark, convert content sections to light, keep dso-cta dark**
- [ ] **Step 2: Add scanning line effect to metric count-ups in dso-roi**
- [ ] **Step 3: Verify in browser**

---

### Task 8: Contact Page — Light Theme

**Files:**
- Modify: `src/app/contact/page.tsx`

- [ ] **Step 1: Convert contact form section to full light theme**
- [ ] **Step 2: Verify in browser**

---

### Task 9: Navbar + Footer Light Theme

**Files:**
- Modify: `src/components/layout/navbar.tsx`
- Modify: `src/components/layout/footer.tsx`

- [ ] **Step 1: Update navbar to work on light backgrounds**

Transparent on dark heroes, solid white on scroll/light sections. Update text and hover colors.

- [ ] **Step 2: Update footer — can stay dark or go light based on CTA section**
- [ ] **Step 3: Verify navigation across all pages**

---

### Task 10: Final Verification

- [ ] **Step 1: Run production build**
- [ ] **Step 2: Check all pages in browser for consistency**
- [ ] **Step 3: Commit all changes**
