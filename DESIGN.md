# Design System

## Typography
- **Heading Font:** system-ui, -apple-system, "Segoe UI", sans-serif
- **Body Font:** system-ui, -apple-system, "Segoe UI", sans-serif
- **Monospace Font:** "SFMono-Regular", "Consolas", "Liberation Mono", monospace (for IPs, CLI, config output)
- **Size Scale:** 0.8125rem / 0.875rem / 1rem / 1.125rem / 1.25rem / 1.5rem / 2rem / 2.5rem (minor-third-ish, tuned for dense technical tables)

## Color Palette (OKLCH Space)
### Primary Colors
- Primary: `oklch(58% 0.16 240)` — operational blue
- Secondary: `oklch(50% 0.12 200)` — teal-blue, used for secondary actions/links
- Accent: `oklch(70% 0.18 150)` — signal green, used for "active/success" emphasis (VLAN/config output highlights)

### Neutral Colors
- Background: `oklch(15% 0.01 250)` (dark, default) / `oklch(99% 0 0)` (light)
- Surface: `oklch(20% 0.015 250)` (dark) / `oklch(97% 0 0)` (light)
- Text: `oklch(95% 0.005 250)` (dark) / `oklch(18% 0 0)` (light)
- Text Secondary: `oklch(70% 0.01 250)` (dark) / `oklch(42% 0 0)` (light)
- Border: `oklch(32% 0.015 250)` (dark) / `oklch(88% 0 0)` (light)

### Status Colors
- Success: `oklch(70% 0.16 150)`
- Warning: `oklch(75% 0.16 80)`
- Error: `oklch(60% 0.2 25)`
- Info: `oklch(65% 0.14 220)`

## Spatial Rhythm
- **Base Unit:** 8px grid
- **Spacing Scale:** 4 / 8 / 16 / 24 / 32 / 48 / 64px (`--space-xs` … `--space-3xl`)
- **Breakpoints:**
  - Mobile: 320px
  - Tablet: 768px
  - Desktop: 1024px
  - Wide: 1440px+

## Motion & Animation
- **Duration:** Subtle (150ms) for hover/focus, Normal (300ms) for panel transitions
- **Easing:** ease-out for entrances, ease-in for exits
- **Principles:** Purposeful only — used for nav active-state, tool output reveal, form validation feedback. No decorative motion.

## Component Library
### Foundation
- [x] Buttons (primary, secondary, ghost)
- [x] Forms (text input, number input, select, validation states)
- [x] Cards (nav landing cards, reference content cards)
- [x] Navigation (sticky top nav, active-page state)
- [x] Tables (dense CLI/protocol reference tables)

### Interactive Elements
- [x] Result/output panels (subnet calculator, VLAN builder — monospace, copyable)
- [x] Inline validation/error messages
- [x] Filter/search input (CLI command reference)

## Visual Hierarchy
- **Primary actions:** Filled button, primary color, high contrast
- **Secondary actions:** Outlined/ghost button, secondary color
- **Tertiary actions:** Text-only links, underline on hover
- **Disabled states:** 40% opacity, no pointer events

## Accessibility Standards
- Minimum contrast ratio: 4.5:1 for text (verified for both light and dark palettes above)
- Touch targets: 44px minimum
- Focus indicators: 2px solid outline, offset 2px, visible in both themes
- Color not the only indicator (validation errors use icon/text + color; VLAN conflicts flagged with text, not color alone)

---
