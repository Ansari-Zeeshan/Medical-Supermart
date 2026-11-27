# UI Design System & Component Rules

This file is the authoritative rule for visual and UX consistency in the Medical Supermart application. It enforces rules defined in `docs/DESIGN_SYSTEM.md` and `AGENTS.md`.

---

## 1. Theme Tokens & Palette

### Light Mode
- **Background**: `#F7F7FC`
- **Surface**: `#FFFFFF`
- **Primary Accent**: `#7866F5`
- **Secondary Accent**: `#A99CFB`
- **Border**: `#E8E8F1`
- **Text Primary**: `#25253A`
- **Text Secondary**: `#7C7C96`

### Dark Mode
- **Background**: `#111218`
- **Surface**: `#1B1C25`
- **Secondary Surface**: `#242531`
- **Primary Accent**: `#8877FF`
- **Border**: `#30313D`
- **Text Primary**: `#F2F2F7`
- **Text Secondary**: `#A3A3B8`

---

## 2. Strict UI Constraints

1. **Never Invent Colors or Styles**:
   - Use existing design tokens and Tailwind classes mapped to CSS variables.
   - Primary buttons must always use `#7866F5` (`#8877FF` in dark mode).
   - Destructive actions must consistently use `#EF4444`.
   - Never use arbitrary inline styling or unapproved color schemes.

2. **No Color-Only Indicators**:
   - Status indicators must always combine color with an explicit label or text badge (e.g. `In Stock`, `Low Stock`, `Out of Stock`, `Expiring Soon`).

3. **No Non-Functional / Inert Controls**:
   - Every button, dropdown, and input rendered in a completed view must be fully wired and functional.
   - Destructive actions (deletions, returns, write-offs) must require modal confirmation.

4. **Component Hierarchy & Reusability**:
   - Reuse existing shared components (`KpiCard`, `Modal`, `ReceiptModal`, `Header`, `Sidebar`).
   - Cards must maintain consistent border radii (`rounded-2xl` or `rounded-xl`) and subtle borders (`border-[#E8E8F1]` / `dark:border-[#30313D]`).
   - Spacing, paddings, and typography must remain uniform across all views.

5. **Responsiveness & State Handling**:
   - Every view must provide explicit Loading states, Empty states, and Error states.
   - Preserve user input during form validation errors.
   - POS billing counter must support keyboard navigation shortcuts (`⌘F` search, `F4` complete sale).

6. CLS & Master component (Cumulative Layout Shift)
   - There shouldn't be any cumulative layout once you create any dropdown input search box doing filter etc. check
     once is there any CLS there, fix it up first.
   - There should be master component for input search and dropdown and it will render everywhere dynamically values
     and behaviour should be changed according to the value needs and functionality
   - Make sure Large Contentful Paint optimize it well to render it faster, make it scable application so that in future
     it can scale it up and handles huge traffic.
