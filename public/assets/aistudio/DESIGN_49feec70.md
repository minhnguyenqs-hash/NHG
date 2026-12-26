---
name: Executive Precision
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
  secondary: '#5b598c'
  on-secondary: '#ffffff'
  secondary-container: '#c7c3fe'
  on-secondary-container: '#514f81'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#002114'
  on-tertiary-container: '#069669'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#e3dfff'
  secondary-fixed-dim: '#c4c1fb'
  on-secondary-fixed: '#181445'
  on-secondary-fixed-variant: '#444173'
  tertiary-fixed: '#85f8c4'
  tertiary-fixed-dim: '#68dba9'
  on-tertiary-fixed: '#002114'
  on-tertiary-fixed-variant: '#005137'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.025em
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.015em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: -0.005em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
  numeric-metric:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.03em
  numeric-table:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: -0.01em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style
The design system serves an executive-grade cost estimation and construction pricing platform. The visual tone must exude structural certitude, institutional trust, and high-density operational control. Designed specifically for commercial directors, chief estimators, and construction portfolio managers, the UI communicates absolute fiscal accuracy.

The visual style blends **Corporate Modernism** with high-density data discipline:
- Crisp white calculation panels elevated against an architectural cool-slate foundation.
- Deep, structural navy anchors navigation to establish permanence and authority.
- Micro-interactions are brief (120–160ms) and functional, avoiding decorative flourishes in favor of snappy tabular updates, rapid inline editing, and instant visual validation of calculations.

## Colors
The palette leverages high-contrast architectural and fiscal pigments. The workspace foundation is set on `#F8FAFC`, allowing `#FFFFFF` calculation sheets and metric cards to stand out with pristine clarity.

- **Primary (`#0F172A`)**: Deep structural slate-navy. Reserved for primary operational rail navigation, critical brand anchors, primary CTA states, and dominant hierarchy elements.
- **Secondary (`#1E1B4B`)**: Fiscal navy. Specifically reserved for financial ledgers, large metric unit readouts, unit rate highlights, and high-importance financial sums.
- **Tertiary (`#059669`)**: Emerald prosperity. Directs attention to positive variance, healthy profit margins, verified rates, and approved procurement items.
- **System States & Alert Tokens**:
  - **Warning Amber (`#D97706`)**: Indicates cost overruns under 5%, pending bid verifications, and fluctuating material rates.
  - **Risk Crimson (`#DC2626`)**: Critical budget breaches, unapproved variances, and structural price anomalies.
- **Surface & Boundary Values**:
  - Canvas Canvas: `#F8FAFC`
  - Card & Modal Surface: `#FFFFFF`
  - Subtle Dividing Rule: `#E2E8F0`
  - High-precision Border: `#CBD5E1`

## Typography
The system couples **Plus Jakarta Sans** for structural section headings and KPI anchors with **Inter** for standard body text, input states, and tabular figures. 

All financial data, bill-of-quantities (BOQ) figures, and estimating fields must enforce OpenType tabular numbers (`font-variant-numeric: tabular-nums; lining-nums;`) to preserve precise column alignment across currency codes, unit rates, quantities, and totals. 

Use `label-sm` strictly in uppercase with an expanded tracking value for column headers, badge chips, and category breadcrumbs.

## Layout & Spacing
The layout follows an asymmetrical administrative model: a fixed-width 260px primary navigation sidebar anchored in `#0F172A` paired with a fluid, multi-column workspace grid designed for enterprise displays (minimum target: 1440px wide).

- **Grid System**: 12-column fluid grid system over the canvas area with responsive margins (`margin` on mobile, `margin-desktop` on displays >= 1024px).
- **Data Table Layout Rules**: Construction line-item spreadsheets collapse horizontal scroll dependencies by grouping auxiliary meta-tags beneath the description column, maintaining constant visibility for Unit, Quantity, Unit Rate, and Total Cost.
- **Rhythm**: Internal card gaps, form fields, and input stacks follow a strict 4px/8px modular cadence (`space-xs` through `space-xl`).

## Elevation & Depth
Depth is achieved through architectural edge delineation rather than heavy diffusion. This keeps dense grids legible without visual murkiness.

- **Baseline Level (Canvas)**: `#F8FAFC` flat surface.
- **Level 1 (Cards, Metric Containers, Sheet Panels)**: Pure `#FFFFFF` background with a crisp 1px perimeter border of `#E2E8F0` and an ultra-subtle ambient drop: `box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.02)`.
- **Level 2 (Active Table Rows, Popovers, Dropdown Menus)**: `#FFFFFF` with a reinforced border of `#CBD5E1` and `box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)`.
- **Level 3 (Calculation Modals, Cost Drawer Overlays)**: `#FFFFFF` floating over a 40% `#0F172A` backdrop blur layer with `box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.08)`.

## Shapes
The shape language uses subtle, clean rounding (`roundedness: 1`). Radii are kept tight (0.25rem / 4px base) to convey engineering discipline and optimize pixel density within complex data grids.

- **Standard Controls (Inputs, Buttons, Cell Popovers)**: `0.25rem` (4px).
- **Surface Panels (KPI Cards, Metric Modules, Slide-out Drawers)**: `0.5rem` (8px).
- **Status Badges & Quick-Filter Tags**: Semi-rounded pills using full contextual radius or crisp 4px edges with 1px inset borders to maintain compact line heights in data grids.

## Components

### Buttons
- **Primary**: Solid `#0F172A` background, `#FFFFFF` text, 4px border radius. Hover state transitions to `#1E293B`. Active: `#020617`.
- **Secondary / Action**: `#FFFFFF` background, `#0F172A` text, 1px border of `#CBD5E1`. Hover: `#F1F5F9`.
- **Tertiary / Success Action**: `#059669` fill with `#FFFFFF` text for "Approve Bid", "Export BOQ", or "Lock Rate". Hover: `#047857`.

### KPI Metric Cards
Structured with a `#FFFFFF` fill, 1px `#E2E8F0` border, and 16px internal padding. Category label in `label-sm` muted slate (`#64748B`), large financial figure using `numeric-metric` in deep navy (`#1E1B4B`), and variance pill (e.g., `+4.2% vs baseline`) rendered in `#059669` (success) or `#DC2626` (cost overrun) on 10% tinted background fills.

### Data Tables & BOQ Grids
- **Header**: Height 36px, `#F8FAFC` background, uppercase `label-sm` text in `#64748B`, with 1px border bottom `#CBD5E1`.
- **Rows**: Height 44px (compact mode: 36px), zebra-striping avoided; rows alternate cleanly with 1px bottom border `#E2E8F0`. Hover state triggers `#F8FAFC` background. Active/selected row displays a 2px left border accent in `#0F172A` on `#F1F5F9`.
- **Numeric Alignment**: Text columns align left; monetary rates, units, and quantities align right using `numeric-table`.

### Precision Estimating Inputs
- **Base State**: Height 36px, pure `#FFFFFF` background, 1px border `#CBD5E1`, text in `#0F172A`.
- **Focus State**: 1px border `#0F172A` with a 2px `#0F172A1A` halo.
- **Prefix / Suffix Elements**: Locked right-aligned unit indicators (e.g., `VND`, `m³`, `tấn`) rendered in `#64748B` with non-editable `#F1F5F9` backgrounds.

### Status Chips & Badges
Height 20px, font `label-sm`, padding 0 8px.
- **Approved / Verified**: `#ECFDF5` background, `#059669` text, `#A7F3D0` border.
- **Review Required / Fluctuating**: `#FFFBEB` background, `#D97706` text, `#FDE68A` border.
- **Over Budget / Critical**: `#FEF2F2` background, `#DC2626` text, `#FECACA` border.
- **Neutral Draft**: `#F1F5F9` background, `#475569` text, `#CBD5E1` border.