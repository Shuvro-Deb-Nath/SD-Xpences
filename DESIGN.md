---
name: "SD-Xpences"
description: "High-contrast blue-and-obsidian glassmorphic mobile design system for SD-Xpences, a personal BDT expense tracker with vivid category color coding and fluid micro-interactions."
---

## Overview

SD-Xpences is a single-user, mobile-first personal expense tracker built to feel like an installed native app at a 390 × 844 px viewport. The visual direction pairs **High-Contrast Blue & Obsidian Glassmorphism** with **Tactile Liquid-Ripple Micro-interactions**: deep cobalt-to-obsidian gradients anchor hero surfaces, translucent frosted glass cards float with crisp specular top-edge highlights, and saturated category hues pop cleanly against both deep night surfaces and crisp icy-daylight canvases. Every color denotes a distinct financial meaning—income, expense, transfer, wallet, or spending category—while keeping all BDT (`৳`) figures large, tabular, and effortlessly readable with one-thumb ergonomics.

## Colors

The palette is anchored on electric cobalt (`#1A56FF`) and deep obsidian blue-black (`#070911`), paired with high-saturation semantic and category colors so every financial signal is immediately distinguishable at a glance.

- **Primary & Cobalt Base:** Drives primary actions, active navigation states, hero balance gradients, and specular focus rings.
- **Income & Savings (`income`):** Vivid emerald-mint (`#00D68F`) signals inflows, positive net savings, and healthy budget headroom.
- **Expense (`expense`):** Saturated coral-crimson (`#FF4D6D`) signals outflows and 100% budget overruns.
- **Transfer & Aqua (`transfer`):** Electric cyan (`#00B4D8`) signals wallet-to-wallet transfers and liquid ripple accents.
- **Category & Wallet Coding:** Each of the 10 categories (`Food`, `Transport`, `Education`, `Mobile`, `Internet`, `Shopping`, `Health`, `Entertainment`, `Lent`, `Others`) and both wallets (`Cash`, `bKash`) carries a dedicated, high-contrast hue.

```yaml
colors:
  cobalt-glow: "#1A56FF"
  obsidian-base: "#070911"
  wallet-cash: "#10B981"
  wallet-bkash: "#E2136E"
  cat-food: "#FF7A33"
  cat-transport: "#00B4D8"
  cat-education: "#8B5CF6"
  cat-mobile: "#EC4899"
  cat-internet: "#3B82F6"
  cat-shopping: "#F59E0B"
  cat-health: "#10B981"
  cat-entertainment: "#A855F7"
  cat-lent: "#06B6D4"
  cat-others: "#64748B"
  light:
    income: "#006E49"
    expense: "#BE2B47"
    transfer: "#006687"
    warning: "#976813"
    primary: "#003FD1"
    on-primary: "#FFFFFF"
    primary-container: "#1A56FF"
    on-primary-container: "#FFFFFF"
    secondary: "#4659A6"
    on-secondary: "#FFFFFF"
    secondary-container: "#9AACFF"
    on-secondary-container: "#122975"
    tertiary: "#972900"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#C13700"
    on-tertiary-container: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F4F6FF"
    on-background: "#0D111C"
    surface: "#F4F6FF"
    surface-dim: "#D9D9E6"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EDF0FF"
    surface-container: "#E4E8FA"
    surface-container-high: "#DCE1F5"
    surface-container-highest: "#D2D8EE"
    on-surface: "#0D111C"
    surface-variant: "#E0E1F6"
    on-surface-variant: "#3D4357"
    outline: "#6E748C"
    outline-variant: "#C3C5D9"
    inverse-surface: "#141824"
    inverse-on-surface: "#F0EFFD"
    inverse-primary: "#B8C4FF"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    income: "#00E59B"
    expense: "#FF5C7A"
    transfer: "#22D3EE"
    warning: "#FFB020"
    primary: "#B8C4FF"
    on-primary: "#002584"
    primary-container: "#1A56FF"
    on-primary-container: "#FFFFFF"
    secondary: "#B8C4FF"
    on-secondary: "#122975"
    secondary-container: "#30438F"
    on-secondary-container: "#E6E8FF"
    tertiary: "#FFB59F"
    on-tertiary: "#5F1600"
    tertiary-container: "#C13700"
    on-tertiary-container: "#FFE4DC"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#070911"
    on-background: "#F0F3FF"
    surface: "#070911"
    surface-dim: "#070911"
    surface-bright: "#202536"
    surface-container-lowest: "#0C0F1A"
    surface-container-low: "#111626"
    surface-container: "#161C30"
    surface-container-high: "#1E2640"
    surface-container-highest: "#26304F"
    on-surface: "#F0F3FF"
    surface-variant: "#28304A"
    on-surface-variant: "#B8C0D9"
    outline: "#7D87A6"
    outline-variant: "#2E3756"
    inverse-surface: "#F0F3FF"
    inverse-on-surface: "#0D111C"
    inverse-primary: "#004AF0"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

Geometric precision meets high-legibility numeric clarity. **Space Grotesk** gives headings and large `৳` balances a bold, architectural presence; **Ubuntu** keeps labels, category names, and transaction notes warm and readable; **Space Mono** anchors tabular figures, dates, and exact currency amounts. All numeric amounts use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  title-md:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Ubuntu"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Ubuntu"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Ubuntu"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 0px
```

## Layout & Spacing

Designed for a **390 × 844 px mobile-first viewport** with one-thumb ergonomics. A 4px base grid governs all padding and gaps. Interactive tap targets maintain a minimum 44 × 44 px footprint, and the persistent bottom navigation bar (`Home`, `History`, center `+` FAB, `Reports`, `More`) sits anchored at the bottom with generous bottom safe-area clearance (`96px` bottom scroll padding on main content).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 20px
  page-margin: 16px
```

## Elevation & Depth

Depth is achieved through **layered translucent glassmorphism, specular edge lighting, and soft ambient shadows**:

- **Glassmorphic Cards:** Translucent fills (`backdrop-blur-xl`) paired with a crisp `1px` specular top/inner highlight (`border-white/15` in dark mode, `border-white/70` in light mode) and soft tinted shadows (`0 12px 32px -8px rgba(10, 25, 80, 0.35)`).
- **Hero Balance Surface:** Rich multi-stop blue-to-obsidian gradient with subtle radial light bloom so white `৳` figures pop with > 7:1 contrast.
- **Interactive Ripple & Press:** Every tap target responds with a water-drop ripple wave, subtle `scale-[0.98]` press compression, and specular sheen shift on hover/focus.

## Shapes

Generous, fluid curvature gives every surface a liquid, tactile feel. Cards and sheets use large radii (`20px`–`24px`), nested inner tiles step down to `16px`, interactive pills and navigation indicators use full pill rounding, and the center `+` action button uses a sculpted squircle-pill with an elevated glow ring.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is fluid, spring-inspired, and strictly hardware-accelerated (`transform` and `opacity` only). App launch cards cascade upward with a staggered deceleration curve; water-drop ripples expand from tap points; modal sheets glide smoothly from the bottom edge. All animations honor `prefers-reduced-motion`.

```yaml
motion:
  tap-press:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  ripple-wave:
    duration: 450ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-enter:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-exit:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, calm, and encouraging—never preachy or cluttered.
- **Capitalisation:** Sentence case for greetings, headers, and list items; concise 1–2 word labels for bottom navigation and filter chips.
- **Currency & Numbers:** Always prefix Bangladeshi Taka with `৳` and format with standard comma grouping (`৳7,750`, `৳180`).
- **Action Labels:** Use clear verb-first labels (`Add Expense`, `Transfer Funds`, `Save as PDF`).
- **States:** Empty states pair a clear icon with a single primary action; error states name what failed and offer a one-tap retry.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **List** → `@components/list.html` — `list-single`, `list-two-line`, `list-leading-icon`, `list-trailing-action`, `list-interactive`, `list-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
