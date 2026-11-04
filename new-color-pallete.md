---
name: Monochrome Editorial Experience
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#515f74'
  on-secondary: '#ffffff'
  secondary-container: '#d5e3fc'
  on-secondary-container: '#57657a'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#001d31'
  on-tertiary-container: '#188ace'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#d5e3fc'
  secondary-fixed-dim: '#b9c7df'
  on-secondary-fixed: '#0d1c2e'
  on-secondary-fixed-variant: '#3a485b'
  tertiary-fixed: '#cce5ff'
  tertiary-fixed-dim: '#93ccff'
  on-tertiary-fixed: '#001d31'
  on-tertiary-fixed-variant: '#004b73'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 3rem
    fontWeight: '700'
    lineHeight: '1.15'
    letterSpacing: -0.03em
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 2.25rem
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 2rem
    fontWeight: '600'
    lineHeight: '1.25'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.5rem
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.25rem
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 1rem
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 1.125rem
    fontWeight: '400'
    lineHeight: '1.65'
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 0.9375rem
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: -0.005em
  body-sm:
    fontFamily: Inter
    fontSize: 0.8125rem
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: 0em
  label-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: '500'
    lineHeight: '1.25'
    letterSpacing: 0em
  label-sm:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '500'
    lineHeight: '1.25'
    letterSpacing: 0.02em
  mono-code:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: '400'
    lineHeight: '1.4'
    letterSpacing: -0.01em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 2rem
  gutter-mobile: 1rem
  margin: 3rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system embodies an editorial, high-precision aesthetic tailored for senior software engineers, systems architects, and product designers. It strips away ornamental detritus—eschewing gratuitous drop shadows, saturated status badges, and decorative illustrations—in favor of structural clarity, typographic hierarchy, and considered negative space. 

The visual style synthesizes modern Swiss minimalism with high-end editorial documentation. The tone is authoritative, composed, and deliberate. Depth is established through subtle 1px architectural lines, tonal background shifts, and rigorous alignment rather than artificial skeuomorphism or heavy dimensional shadows. Interfaces built with this system should feel like reading a masterfully typeset monograph or an executive technical whitepaper.

## Colors

The palette is rooted in cold slate, deep charcoal, and chalk neutrals, engineered to maximize legibility and minimize cognitive fatigue.

- **Primary (`#0F172A` - Slate 900):** Anchors display titles, prominent timeline nodes, active interactive states, and core body text. It provides absolute contrast without the harshness of `#000000`.
- **Secondary (`#475569` - Slate 600):** Governs secondary metadata, company descriptors, dates, and narrative context.
- **Tertiary (`#0284C7` - Sky 600):** Employed with extreme restraint as an editorial accent—strictly reserved for focused links, key external references, and discrete active status indicators.
- **Neutral (`#64748B` - Slate 500):** Provides subtle guidance for sub-labels, icons, and deactivated interactive tokens.

### Background & Surface Hierarchy
- **Canvas Base:** `#FFFFFF` (pure white for pristine reading contrast).
- **Surface Muted:** `#F8FAFC` (Slate 50, utilized for interactive tag backgrounds and alternating timeline track blocks).
- **Border Subtle:** `#E2E8F0` (Slate 200, used for structural rule lines, timeline spines, and item partitions).
- **Border Hover:** `#94A3B8` (Slate 400, for micro-interactions on selectable surfaces).

## Typography

Typography delivers the core architecture of this design system. It combines the geometric clarity and contemporary authority of **Plus Jakarta Sans** for titles and section markers with the neutral, hyper-legible optical rhythm of **Inter** for narrative body copy, dates, and technical logs.

### Application Guidelines
- **Headlines:** Set with negative letter-spacing to reinforce density and cohesion at scale. Never capitalize entire titles unless rendering monospaced project codes or category kickers.
- **Narrative Copy:** Experience bullet points, impact summaries, and technical narratives use `body-md` with relaxed `1.6` line-height to maintain tracking over wide reading measures.
- **Metainfo & Dates:** Role durations, company domains, and technical stacks leverage `label-sm` or `mono-code` for precise alignment against headline Baselines.

## Layout & Spacing

The layout is structured around an asymmetrical fixed-content grid with an optimal reading constraint (maximum width: 1040px) centered within an expansive canvas.

### Layout Mechanics
- **Experience Spine (Desktop):** A dual-column layout utilizing a 1:3 ratio. The left column (25% width) holds tenure ranges, employment status, and company metadata. The right column (75% width) contains title, technical domain tags, key responsibilities, and quantified impact statements.
- **Mobile Reflow:** Below 768px, the layout converts to a single vertical column. The metadata shifts above the job role, connected by a hairline vertical marker (`#E2E8F0`).
- **Section Margins:** Generous separation (`space-xl` multiplied by 1.5 to 2) between experience eras to allow parsing without cognitive clutter.
- **Component Breathing Room:** Experience entries are padded internally with `space-lg` to prevent visual collision between tags and narrative descriptions.

## Elevation & Depth

This system intentionally eliminates traditional cast shadows, soft blurs, and skeuomorphic bevels. Visual depth is articulated entirely through **low-contrast outlines, tonal hierarchy, and physical border structures**.

### Depth Tiers
- **Tier 0 (Base Canvas):** `#FFFFFF`. The underlying surface for all editorial reading.
- **Tier 1 (Subtle Inset / Panels):** `#F8FAFC`. Used for hover states on experience rows, callout metrics, or filtering ribbons.
- **Structural Outlines:** A consistent 1px solid hairline (`#E2E8F0`) defines bounding boxes, separators, and interactive boundaries.
- **Focus & Interaction State:** Surface borders transition smoothly to `#0F172A` on focus or selection, shifting visual weight without causing layout reflow or artificial float.

## Shapes

The design system adopts a **Soft (1)** shape language:
- Structural elements (experience cards, technical callouts, input boundaries) utilize `0.25rem` (4px) to `0.375rem` (6px) corner radiuses, maintaining crisp, architectural lines.
- **Exception for Interactive Filters:** Interactive role/stack filters utilize a disciplined pill form (`rounded-full` / `9999px`) to immediately denote clickability and distinguish filtering controls from content containers.
- Border weights are rigidly locked to 1px.

## Components

### 1. Pill Filters (Category & Stack Selectors)
- **Resting State:** Translucent or surface-matched (`#FFFFFF`), border 1px solid `#E2E8F0`, text `label-sm` in `#475569`, padding: 6px 14px, shape: full pill (`9999px`).
- **Hover State:** Border transitions to `#94A3B8`, text shifts to `#0F172A`. Zero elevation.
- **Selected State:** Background `#0F172A`, border `#0F172A`, text `#FFFFFF`. High contrast, crisp, and unambiguous.

### 2. Experience Timeline Item
- **Structure:** Left-anchored hairline border running continuously between roles. An active circular node (diameter: 7px, solid `#0F172A` with white ring offset) denotes tenure points.
- **Card Styling:** Flat, zero drop-shadow. Background is transparent at rest; transitions to `#F8FAFC` on hover with a smooth 150ms ease.
- **Hierarchy:** 
  - Role title: `headline-md` (`#0F172A`).
  - Company & Location: `label-md` (`#475569`).
  - Date Range: `mono-code` (`#64748B`).

### 3. Technology & Competency Tags
- Subdued, non-distracting metadata tags to prevent the "tacky badge" effect.
- **Style:** Flat `#F1F5F9` background, no borders, text in `mono-code` (`#334155`), padding: 3px 8px, border-radius: 4px. No neon indicators or status dots.

### 4. Interactive Action Buttons
- **Primary:** Solid `#0F172A`, label `#FFFFFF`, border-radius 4px, padding: 10px 18px. Subtle hover darkening (`#1E293B`).
- **Secondary / Minimal:** Transparent background, 1px solid `#E2E8F0`, text `#0F172A`, hover border `#0F172A`.

### 5. Metric & Impact Callouts
- Horizontal stats row within experience entries (e.g., latency reduction, revenue impact).
- Composed of large numerals in `headline-lg` (`#0F172A`) paired immediately with a micro-label below in `label-sm` (`#64748B`). Outlined by subtle top and bottom hairlines (`#E2E8F0`).