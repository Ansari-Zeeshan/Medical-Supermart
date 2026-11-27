# Architecture Decision Record (ADR-001)

## Decision
Title: Adoption of Wharf Boutique SaaS Aesthetics and GSAP Micro-Animations

## Status
Approved (Explicit User Request)

## Context
The user requested to adapt the visual design, card styling, typography, and micro-animations of Wharf (`https://demo.codeandchill.store/wharf/#customers`) into the Medical Supermart Management System, while keeping 100% of existing medical data, backend APIs, FEFO batch tracking, POS billing, and security models intact.

## Options
- **Option 1**: Keep the initial hospital/pharmacy dashboard theme from Dribbble shot 27596228.
- **Option 2 (Selected)**: Transform the presentation layer to the Wharf boutique aesthetic:
  - Typography: Bricolage Grotesque (display headings) and Hanken Grotesk (body/UI).
  - Surfaces: 24px corner radius (`--r-card: 24px`), frosted glass cards (`rgba(255, 254, 250, 0.78)` in light, `#1F1F24` in dark) with inset light edge borders (`0 1px 0 rgba(255, 255, 255, 0.85) inset`).
  - Warm sand backdrop (`#E9E6DD`) in Light Mode and deep charcoal night (`#141417`) in Dark Mode.
  - Micro-animations: GSAP-powered staggered card entrances (`animateCardsEntrance`), table cascades (`animateTableRows`), and horizontal progress bar animations (`animateProgressBars`).

## Rationale
Wharf provides an ultra-premium, modern, and distinctive user experience with high-contrast pill switchers, clean typography, and buttery-smooth GSAP micro-animations. This significantly elevates the perceived quality of the Medical Supermart application without compromising any underlying business or medical data integrity.

## Tradeoffs
- Requires loading Google Fonts (`Bricolage Grotesque` and `Hanken Grotesk`).
- Requires the `gsap` dependency for fluid staggered transitions.
- All core business rules, database persistence, FIFO/FEFO batch logic, and RBAC security remain completely untouched and active.

## Consequences
- `client/src/index.css` updated with Wharf design tokens and card classes.
- `client/src/lib/animations.ts` created for reusable GSAP animations.
- `Overview` and `Customers` views upgraded to match Wharf's layout and micro-interactions.
- Verified in both Light Mode (`#E9E6DD`) and Dark Mode (`#141417`).

## Date
2026-11-24
