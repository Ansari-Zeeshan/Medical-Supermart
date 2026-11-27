# Build State & Sprint Progress

## Project State Summary
- **Current Phase**: Sprint 0 through Sprint 12 Complete; System is fully functional, styled to Wharf boutique SaaS standards, hardened for compliance, and covered by automated test suites.
- **Backend Service**: Express + TypeScript server active on `http://localhost:5000` supporting both `/api` and `/api/v1` routes with JSON disk persistence (`server/data/db.json`), Mongoose models, and in-memory transactional cache.
- **Frontend Service**: Vite + React 19 + TypeScript + Tailwind CSS v4 active on `http://localhost:3000`. Clean production builds with 0 TypeScript errors.
- **UI & Design System**: Full transformation across all views to Wharf boutique SaaS aesthetic (`https://demo.codeandchill.store/wharf`) featuring Bricolage Grotesque & Hanken Grotesk typography, 24px frosted glass cards (`wharf-card`), warm sand Light Mode (`#E9E6DD`), deep slate/charcoal Dark Mode (`#111218`), GSAP magnetic sliding pill navigation in the sidebar, rolling numeric counters, and staggered card/row entrances. Documented in `docs/decisions/ADR-001-wharf-aesthetic.md`.

---

## Sprint Implementation Status (Per `docs/Implementation_plan.md`)

| Sprint | Description | Status | Evidence / Notes |
| :--- | :--- | :--- | :--- |
| **Sprint 0** | Foundation, Scaffolding, TypeScript, Envs |  Done | Client and Server scaffolds, TS configs, Vite, environment setup. |
| **Sprint 1** | Design System, Layout, Light/Dark Modes, Nav |  Done | Custom design tokens, Header, Sidebar, KpiCards, responsive grids, ThemeContext, `.agents/rules/ui-design-system.md`. |
| **Sprint 2** | Authentication, Session, RBAC & Audit Events |  Done | Persona switcher, JWT mock, server-side `/api/v1/audit-logs` endpoint, and live Security Audit Trail in StaffView. |
| **Sprint 3** | Product Catalog, SKU, Barcode, Categories |  Done | 104+ realistic items, Category management, search, filters, ProductFormModal. |
| **Sprint 4** | Inventory, Batches, Expiry, FEFO, Adjustments |  Done | FEFO sorting, live immutable `inventoryMovements` ledger in InventoryOverview, 30/60/90-day expiry tabs. |
| **Sprint 5** | Suppliers & Purchase Orders, Receiving |  Done | PO builder, Receiving modal, batch intake, automatic positive inventory movement generation. |
| **Sprint 6** | POS, Cart, Discounts, Taxes, Checkout |  Done | 2-panel POS counter, barcode search, GST calculation, thermal/A4 receipt modal, FEFO batch deduction. |
| **Sprint 7** | Bills & Sales History, PDF, Print, Reprint |  Done | SalesView with filters, printable cash memo, duplicate prevention. |
| **Sprint 8** | Returns & Refunds, Restocking |  Done | ReturnsView with original invoice lookup, condition disposition, and RESTOCK movement recording. |
| **Sprint 9** | Customers, Subscriptions & Customer Portal |  Done | 52+ customers, Refill schedules, CustomerPortalView with IDOR boundary and Wharf frosted styling. |
| **Sprint 10** | Analytics & Financial Reports (P&L, Margins) |  Done | Multi-period revenue/profit spline, Category donut, top margins, CSV export, Wharf ReportsView. |
| **Sprint 11** | Staff, Roles, Settings, Audit Logs |  Done | StaffView with permission matrix, Wharf SettingsView, audit logs API & UI viewer. |
| **Sprint 12** | Production Readiness, Tests, Security Gates |  Done | Node.js automated test runner suite (`server/test/compliance.test.ts`) covering FEFO, immutable ledgers, return restocking, GST math, and audit trails. |

---

## Resolved Discrepancies
1. **API Base Path**: Server mounts both `/api` and `/api/v1` aliases, satisfying `docs/API_contract.md` while maintaining 100% backward compatibility with client endpoints.
2. **Immutable Inventory Movements Ledger**: Implemented `inventoryMovements` entity in `store.ts`, backed by `GET /api/v1/inventory/movements`, recording all sales, purchase receipts, adjustments, and returns restocking with exact mathematical deltas.
3. **Audit Logging Backend**: Implemented dedicated `auditLogs` collection, `GET /api/v1/audit-logs` endpoint, and UI audit viewer inside StaffView.
4. **Test Suite**: `npm test` script wired in `server/package.json` with 6 passing automated tests covering all critical compliance criteria.
5. **Animation Deduplication**: Integrated `hasAnimatedRef` guards across `AdminDashboard`, `ReportsView`, `CustomersView`, `CategoriesView`, `SuppliersView`, `SubscribersView`, `StaffView`, and `ReturnsView` to prevent duplicate firing of GSAP entrance timelines between loading skeletons and fetched data. Refined `App.tsx` page-in transition with tween cancellation.
6. **Formal P&L Statement & Multi-Tender Reporting**: Upgraded `ReportsView` into a full-featured Financial Statement Suite featuring a formal Income Statement (Gross Sales, Subscriptions, Returns, COGS, OPEX, EBITDA, GST, and Net Profit After Tax), Payment Tender channel analytics, and Statutory GST Tax filing summaries.
7. **Complete Route Coverage**: Wired all missing sidebar routes in `App.tsx`, including `activity_logs` (`StaffView initialTab="audit"`) and deep-linked analytics segments (`pnl`, `revenue`, `products`, `overview`).
8. **Point of Sale (POS) Dynamic Tender & Checkout Flow**: Removed default/preselected payment method on cart load; tender options and checkout trigger now render conditionally only when items exist in the cart. Added interactive quick-cash presets, dynamic UPI verification status, and clear payment method selection prompts.
9. **Warm Golden Yellow Primary Theme Tokens**: Unified all `primary` and `brand` button variants, cart grand totals, product card add buttons, checkout action buttons, and active indicators to Wharf's signature warm golden yellow (`#F4C24A` / `#E5B53D` with `#1F1F24` text).
10. **Universal Custom Select Dropdowns & Stacking Context Elevation**: Replaced all remaining native `<select>` HTML elements across the application (`PointOfSale`, `ReportsView`, `ProductFormModal`, `CreatePoModal`, `StockAdjustmentModal`, `ReturnsView`, `StaffView`) with the master custom `SelectDropdown` component. Elevated filter toolbars to `relative z-30` above table stacking contexts, enhanced `SelectDropdown` with dynamic z-index (`z-[9999]`), auto-upward opening detection when near viewport boundaries, and fixed `URLSearchParams` empty-filter handling to ensure 109 dummy products render smoothly in the catalog.
11. **Smooth Translating Slider Pill for Master SegmentTabs**: Re-engineered master `SegmentTabs` (`client/src/components/common/SegmentTabs.tsx`) to feature a hardware-accelerated magnetic sliding pill indicator. Using GSAP horizontal translation (`x`, `width`), dynamic travel stretch/squash physics (`power3.out`), and zero-delay instant positioning on first mount, tabs glide smoothly between selections rather than jumping. Replaced hardcoded period button switchers in `AdminDashboard` (7 days / 30 days / 90 days), `InventoryOverview` (expiry timelines), and `SettingsView` (profile, billing, rules, theme) with master `SegmentTabs`.
12. **Hardware-Accelerated Fluid Slider Translation (Compositor Thread)**: Re-engineered `SegmentTabs` to utilize GPU hardware-accelerated CSS `translate3d` compositing (`cubic-bezier(0.16, 1, 0.3, 1)` over 320ms). Discovered that JS-driven GSAP ticker was previously being aborted by React parent re-render effect lifecycles. Compositor-thread CSS transitions guarantee uninterruptible 60/120fps fluid sliding with zero width wobble and zero frame drops, confirmed with live frame-by-frame telemetry in Chrome DevTools MCP.
13. **Wharf Team & Roles Transformation (`#team`) & Person-Reactive Permissions**: Fully redesigned `StaffView` (`client/src/components/staff/StaffView.tsx`) to match the exact Wharf reference (`https://demo.codeandchill.store/wharf/#team`):
   - **Header**: `Team & roles` title, operational description, and `+ Invite teammate` brand action button.
   - **Left Card ("People")**: Real-time seat consumption (`X of Y seats used • Click person to view permissions`), pastel avatar initials, member name & email, `● Owner` status pill or custom `SelectDropdown` role selector, relative activity timestamp (`Active now`, `Active 1 h ago`), active member selection ring/indicator, and removal action. Structured with fixed-width column slots (`w-[105px]` role, `w-[95px]` activity timestamp, `w-7` actions) guaranteeing sub-pixel vertical alignment of active timestamps and roles across all rows (verified `activityLeft: 611px` across all 6 members).
   - **Right Card (Person-Click Reactive Permissions)**: Clicking any teammate reactively updates the right card to render their specific permissions, custom overrides, category tags, descriptions, and interactive iOS-style toggle switches (`38px x 22px`). Store Owners display an unrevocable sovereign privilege banner with golden checkmarks.
   - **Role Hierarchy & Operating Criteria Tab (Reordered & Accordion)**: Reordered the view so the **Role-Wide Permission Presets Matrix** is positioned first. Placed all detailed Role Operating Criteria cards directly *below* the presets matrix as a responsive **Accordion** with expand/collapse states, rotating chevrons, individual role inspection, and instant "Expand all" / "Collapse all" master controls.
   - **Compliance & Audit Preservation**: Preserved `Security Audit Trail` sub-tab with live audit records. Verified live via Chrome DevTools MCP, passing automated tests, and 0-error TypeScript build.
14. **Wharf Help & Support Module (`#help`) for Admins & Staff**: Fully created and wired the new `HelpSupportView` (`client/src/components/help/HelpSupportView.tsx`) adopting the Wharf boutique SaaS reference (`https://demo.codeandchill.store/wharf/#help`):
   - **Target Audience Alignment**: Tailored specifically for internal pharmacy operations (Store Owners, Managers, Pharmacists, Cashiers, Packers), excluding consumer-facing questions.
   - **Left Column ("Common questions")**: Live keyword search, 6 category filter chips (`All`, `Billing & POS`, `Stock & Inventory`, `Prescriptions & Compliance`, `Staff & Roles`, `Reports & P&L`), and expand/collapse FAQ accordion cards with direct deep links (`Go to module`) to relevant sections.
   - **Right Column 1 ("Talk to us")**: Direct escalation channels: Internal Store Desk (Live Chat with 4-min SLA), Compliance & Regulatory Desk (`compliance@mediseba.com`), and Store Owner Emergency Hotline (`+91 98200 00100`).
   - **Right Column 2 ("Keyboard shortcuts")**: Staff productivity hotkeys for POS billing, quick inventory search, and rapid view switching.
   - **Right Column 3 ("Service status")**: Real-time system uptime (99.98%), cloud sync latency (18ms), and consecutive incident-free operational days badge.
   - **Navigation & Accessibility**: Integrated into sidebar Account section and top Header quick-help trigger. Verified with 0 TypeScript build errors and passing compliance tests.
15. **Wharf Smooth Accordion Animation & Returns & Refunds Integration**:
   - **Smooth Hardware-Accelerated Accordion**: Replaced abrupt conditional mounting with GPU composited CSS Grid height transitions (`grid-template-rows: 0fr -> 1fr`, `opacity: 0 -> 1`, `translateY(-6px) -> translateY(0)` over 300ms with Wharf's signature cubic bezier `cubic-bezier(0.16, 1, 0.3, 1)` and rotating chevron), verified live via Chrome DevTools MCP (`height: 0` to `161px`).
   - **Returns & Refunds Visibility Elevation**: Promoted `Returns & Refunds` to the primary `Operations` section in `Sidebar.tsx` directly beside `Orders & Sales` so it is permanently visible without scrolling.
   - **Returns & Refunds Quick Action Component**: Integrated a dedicated Returns & Refunds management card at the top of `HelpSupportView` with an interactive "Launch Returns & Refunds" action button and dedicated FAQ topic filter.
   - **Runtime Fix for ReturnsView**: Resolved runtime `TypeError: Cannot read properties of undefined (reading 'toFixed')` caused by legacy test records using `totalRefundAmount` by adding safe fallbacks across `ReturnsView.tsx` and updating `compliance.test.ts`. Verified all 5 logged return records render cleanly with 0 console warnings.
16. **Universal Master Common Accordion Module (`Accordion.tsx`)**:
   - **Centralized Reusability**: Created `client/src/components/common/Accordion.tsx` (exported via `common/index.ts`) providing unified expand/collapse accordion behavior everywhere in the application.
   - **Flexible API**: Supports data-driven dynamic item rendering (`items?: AccordionItemData[]`) or declarative JSX children (`<AccordionItem ... />`), single or multi-item expansion (`allowMultiple`), controlled or uncontrolled state (`defaultExpanded`, `expandedIds`, `onChange`), and 3 visual design variants (`flush`, `card`, `bordered`).
   - **Hardware-Accelerated Physics**: Uses GPU compositor-thread CSS Grid height interpolation (`grid-template-rows: 0fr -> 1fr`, `opacity`, `translateY(-6px) -> translateY(0)` with `cubic-bezier(0.16, 1, 0.3, 1)` and rotating chevrons).
   - **Unified Across Views**: Refactored both `HelpSupportView` (flush FAQ accordion) and `StaffView` (frosted card Role Criteria accordion) to consume this single common component, verified live via Chrome DevTools MCP.
17. **Wharf Reports Transformation (`#reports/revenue`)**:
   - **Top Slider Tabs**: Integrated master `SegmentTabs` (`Revenue`, `Orders`, `Returns`, `P&L Statement`, `GST & Taxes`).
   - **Wharf Revenue View (`#reports/revenue`)**:
     - **4 Wharf Mini KPI Cards**: `Revenue, 12 weeks`, `Best week`, `Average order`, and `Returned` with percentage deltas.
     - **Weekly Revenue Dual-Bar Chart**: Interactive SVG bar chart with 12 weekly periods comparing *This quarter* (golden amber `#F4C24A`) vs *Last quarter* (subtle shaded bars) with hover hit zones and dynamic tooltip.
     - **Revenue by Category (`.hbars`)**: Horizontal progress bars showing revenue breakdown by medical department with margin percentages.
     - **When Orders Arrive Heatmap (`.heat`)**: Weekday x hourly matrix showing peak dispensing time distribution with intensity-shaded cells and interactive tooltips.
   - **Wharf Orders View (`#reports/orders`)**:
     - **4 Wharf Mini KPI Cards**: `Orders, 12 weeks`, `Items per order`, `Dispensed on time`, and `Time to dispense`.
     - **Weekly Orders Dual-Bar Chart**: Period-over-period order volume comparison.
     - **Orders by Channel (`.hbars`)**: Breakdown across Walk-in counter, Apollo Tele-consult Rx, WhatsApp Prescription desk, and Online delivery.
   - **Wharf Returns View (`#reports/returns`)**:
     - **4 Wharf Mini KPI Cards**: `Returns, 12 weeks`, `Refunded`, `Resolved in`, and `Most returned` product.
     - **Weekly Returns Dual-Bar Chart**: Return volume trendlines.
     - **Why They Came Back (`.hbars`)**: Reason distribution (dosage changes, doctor alterations, adverse symptoms, near-expiry exchanges, damaged packaging).
   - **Accounting & Compliance Integrity**: Preserved the full audited Schedule III P&L Income Statement and Statutory GST (0%, 5%, 12%, 18%) reconciliation tables.
   - **Common Module Reuse**: Reused `SegmentTabs`, `Button`, and `SelectDropdown` without creating competing duplicate components.
   - **Verification**: Verified via Chrome DevTools MCP with zero console errors, 0 TypeScript build errors, and 6/6 passing compliance tests.
18. **Products Component Restoration & Hardening**:
   - **Main Catalog Crash Fix (`ProductsList.tsx` & `ProductDetailsModal.tsx`)**: Resolved runtime `TypeError: Cannot read properties of undefined (reading 'toFixed')` on `product.purchasePrice` by adding safe batch and margin fallback cascades (`Number(product.purchasePrice ?? product.batches?.[0]?.purchaseCost ?? ...).toFixed(2)`), and added `"purchasePrice": 142.5` to `prod-1` in `db.json`. Verified all 104 catalog items render across pages without unmounting.
   - **Dedicated Products Reporting Component (`ProductsReport.tsx`)**: Created modular component exported via `components/reports/index.ts` featuring 4 Wharf mini cards (`Catalog SKUs`, `Highest margin SKU`, `Top volume seller`, `Unrealized stock profit`), a Top 10 Margin Contributor Formulations table, and Inventory Capital & Category Yields side cards.
   - **Reports SegmentTabs Integration**: Added `Products` as a primary navigation tab in `ReportsView.tsx` (`Revenue`, `Orders`, `Returns`, `Products`, `P&L Statement`, `GST & Taxes`). Verified live in Chrome DevTools MCP.
19. **Common Table Module & Wharf Side-Drawer Transformation**:
   - **Common `DataTable` Component (`DataTable.tsx`)**: Created reusable dynamic table module in `client/src/components/common/DataTable.tsx` supporting generic column definitions (`ColumnDef<T>`), custom alignment, cell renderers, row click handlers, loading skeletons, and pagination slots.
   - **Common `Tooltip` Component (`Tooltip.tsx`)**: Created reusable tooltip with position support (`top`, `bottom`), instant hover trigger, pointer arrow, and Wharf elevated glass styling.
   - **Common `SideDrawer` Component (`SideDrawer.tsx`)**: Built right-side slide-over dialog module matching Wharf's `#panel` (`aside.panel`) with backdrop blur, smooth cubic-bezier sliding transition (`cubic-bezier(0.16, 1, 0.3, 1)`), close button, Esc key listener, and body scroll locking.
   - **Product Info 30-Char Truncation with Tooltip**: Enforced maximum 30 character length with `...` ellipsis on product names, displaying the full product name inside `<Tooltip>` on hover.
   - **Single-Line Sub-Pixel Typography Alignment**:
     - **Brand & Category**: Set `whitespace-nowrap truncate` ensuring brand name always stays on one line.
     - **Batch & Expiry**: Set `whitespace-nowrap font-mono` ensuring both batch code and expiry date remain on single lines.
     - **Status Badge**: Set `whitespace-nowrap inline-block` ensuring badges ("In Stock", "Coming Soon", "Out of Stock") never break into two lines.
     - **Actions**: Applied `cursor-pointer` to all interactive icons.
   - **Wharf Right-Side Edit Drawer (`ProductEditDrawer.tsx`)**: Replaced the centered modal edit with a sleek right-side drawer dialog matching Wharf `#customers`, providing live form inputs, commercial pricing auto-discount calculations, stock thresholds, and direct API saving. Verified live with Chrome DevTools MCP.
20. **Dynamic Table Viewport Auto-Fit & Performance Infinite Scrolling**:
21. **Dedicated Login, Profile, and Operational Inbox Suite**:
   - **Login Terminal (`LoginView.tsx`)**: Created boutique SaaS authentication screen with 1-click quick persona selector (Store Owner Dr. Enzo, Pharmacist Sneha Kulkarni, Cashier Rahul Deshmukh, Customer Aarav Mehta), work email & password authentication, remember-me toggle, forgot password PIN modal, and CDSCO & HIPAA encryption badges.
   - **Pharmacist & Staff Profile (`ProfileView.tsx`)**: Created comprehensive profile inspection and management console with avatar initials, role and verification badges, 4 Wharf operational stats cards, master `SegmentTabs` (`Personal & Contact`, `License & Regulatory`, `Security & 2FA`, `System Preferences`), interactive state saving updating `AuthContext`, password renewal with strength validation, TOTP 2FA QR code toggle, and active multi-device terminal session revocation.
   - **Operational Inbox & Alerts (`InboxView.tsx`)**: Created full-page dual-pane operational messaging and alerts console featuring search, category pills (`All`, `Unread`, `Starred`, `Stock & Expiry`, `Orders & Sales`, `Suppliers`, `Team Notes`), priority tags (`Critical`, `Warning`, `Info`, `Notice`), clear color-coded Mark Read (golden `#F4C24A` button with dark text) vs Mark Unread (emerald check icon), compact 1st column width (`w-[340px] xl:w-[360px]`), wide 2nd column chat thread, contextual one-click deep-link shortcuts to relevant modules (Expiry Management, POs, Sales), chat file & image uploads with strict 15 MB validation and preview chips, and "+ Compose Note" broadcast modal.
   - **Header & Navigation Wiring**: Connected `Inbox & Alerts` in `Sidebar.tsx` with unread notification badges, streamlined the sidebar by removing redundant profile menu links and footer widgets, and centered profile access and sign-out in the top-right Header User Profile menu dropdown. Verified with 0 TypeScript build errors and 6/6 passing compliance tests.
   - **Elimination of Window/DOM Scrollbars**: `DataTable` now dynamically calculates its maximum height relative to the viewport (`window.innerHeight - rect.top - bottomOffset`) and confines vertical scrolling internally (`overflow-y-auto custom-scrollbar`), completely eliminating unsightly page-level window scrollbars.
   - **Sticky Table Headers**: Integrated `sticky top-0 z-20` on `thead` with backdrop blur, keeping column headers pinned at the top while rows scroll smoothly underneath.
   - **High-Performance Infinite Scrolling**: Built a dual-trigger infinite scroll engine combining `onScroll` threshold calculation with `IntersectionObserver` on a bottom sentinel row. Loads pages on demand as the user scrolls, appending batches incrementally (tested 25 -> 50 -> 75 rows with 0 layout shift or window scrollbar).
   - **Custom Slim Scrollbar**: Styled `.custom-scrollbar` in `index.css` with 6px width, transparent track, and subtle pill thumb matching Wharf's boutique glass tokens. Verified live via Chrome DevTools MCP.

21. **Elimination of Table Hover CLS, Wharf Slide-Over Animation Modernization & Zero Horizontal Scroll on Sidebar Collapse**:
    - **Cumulative Layout Shift (CLS) on Table Hover**: Resolved hover jump by scoping `.wharf-kpi-card:hover` / `.wharf-card-interactive:hover` transform lifts to small metric cards only, removing generic `translateY(-2px)` from `.wharf-card`, and enforcing `transform: none !important;` on `.wharf-table-card, .wharf-card-static, table, thead, tbody, tr`. Confirmed 0px displacement via Chrome DevTools MCP live telemetry (`deltaY: 0`, `computedTransform: none`).
    - **Modern Animated Right-Side Drawer (`SideDrawer.tsx` & `ProductEditDrawer.tsx`)**: Upgraded `SideDrawer` to adopt the full Wharf boutique slide-over experience (`https://demo.codeandchill.store/wharf/#customers`). Features GSAP smooth sliding panel from `xPercent: 100` to `xPercent: 0` (`duration: 0.38s`, `power3.out`), deep boutique shadow (`rgba(0, 0, 0, 0.45) -24px 0px 60px -25px`), backdrop blur scrim fade-in (`opacity: 0 -> 1`), staggered inner section reveals (`.wharf-drawer-item` `y: 14 -> 0`, `opacity: 0 -> 1`), and controlled exit transitions before unmounting. Added product caching in `ProductEditDrawer` to maintain data during slide-out.
    - **Sidebar Horizontal Scrollbar Elimination on Collapse (`Sidebar.tsx`)**: Fixed the horizontal scrollbar that previously appeared when collapsing the sidebar:
      - Enforced `overflow-x-hidden` on `aside` and `navContainerRef`.
      - In the collapsed state, stacked the logo and toggle button vertically (`flex-col gap-2.5 items-center justify-center p-2.5`) to eliminate the 16px header overflow.
      - Centered the avatar pill in the bottom user card when collapsed.
      - Clamped the magnetic indicator pill width (`max-w-[calc(100%-16px)]`) and bound its coordinates when collapsed (`targetWidth = 44`, `targetLeft = 8`) to eliminate the 150px indicator width overflow.
      - Verified live via Chrome DevTools MCP: `asideScrollWidth: 79`, `asideClientWidth: 79`, `elementsWithScroll: []` (0px horizontal overflow across all descendants).

22. **Dummy Order & Sales Restoration, Dropdown Standardization & Stock/Inventory Common DataTable Transformation**:
    - **Order & Sales Restoration**: Resolved empty sales list bug caused by `new URLSearchParams` serializing `undefined` into the string `"paymentMethod=undefined"` and server filtering by strict string comparison. Implemented `buildQuery` helper in `client/src/services/api.ts` to sanitize all query parameters, hardened `server/src/routes/sales.ts` against case-insensitive `'all'` and `'undefined'`, and enriched seed data with 10 additional pharmaceutical orders. Total sales now accurately render ₹35,708.58 across 16+ invoices.
    - **Dropdown Standardization & High Z-Index**: Restructured `SalesView.tsx` toolbar into an ergonomic flex layout with standard widths (`w-44` for "All Dates", `w-48` for "All Payment Modes") and elevated stacking context (`relative z-30`) so the `z-[9999]` popover menu renders cleanly above tables.
    - **Stock & Inventory Sub-Tabs Streamlining**: Streamlined `InventoryOverview.tsx` sub-tabs strictly to the requested 4 views: `All Inventory Products` (117 SKUs), `Low Stock Products` (2 items), `Manual Audits` (2 adjustments), and `Movement Ledger` (43 movements). Removed `Expiry Management`, `Coming Soon`, and `Out of Stock` from this sub-tab bar as they are already dedicated components in the sidebar.
    - **Universal Master `DataTable` Adoption**: Converted all raw HTML tables in `SalesView.tsx` and `InventoryOverview.tsx` to the master common `DataTable` module with `autoFitHeight={true}`, sticky headers, custom 6px slim scrollbars, infinite scrolling on demand, and 30-char name truncation with elevated `<Tooltip>` bubbles.

23. **Inventory Column Balancing & Dedicated `ExpiryManagementView` Component**:
    - **Balanced Column Widths (`InventoryOverview.tsx`)**: Reduced `Item Details` width to a standard `w-[230px]` (245px rendered) and expanded `Category` (`w-[155px]`), `Batch` (`w-[130px]`), `Expiry Date` (`w-[110px]`), `Stock` (`w-[115px]`), and `Threshold` (`w-[110px]`) so columns are spacious and un-congested.
    - **Dedicated `ExpiryManagementView.tsx` (`client/src/components/inventory/ExpiryManagementView.tsx`)**: Created a standalone Expiry Management & Quarantine module wired to `case 'expiry':` in `App.tsx`. Strictly excludes `All Inventory Products`, `Low Stock Products`, `Manual Audits`, and `Movement Ledger` tabs (handled in `InventoryOverview`).
    - **Three-Tier Expiry Classification & Status Marks**:
      - **Expired (`expiryDate <= now`)**: Red status badge (`Expired` with `AlertOctagon` icon).
      - **Warning (`now < expiryDate <= +3 months`)**: Orange warning badge (`Warning (≤3m)` with `AlertTriangle` icon).
      - **Alert (`+3 months < expiryDate <= +6 months`)**: Golden alert badge (`Alert (≤6m)` with `Clock` icon).
      - Excludes healthy products expiring beyond 6 months.
    - **Common `DataTable` & Clickable Details**: Reuses master `DataTable` (scrollbar starting from `<tbody>`, auto-fit height, infinite scroll) and clickable `<Eye /> Details` pill button. Verified live in Chrome DevTools MCP (`Expired: 14`, `Warning (≤3m): 7`, `Alert (≤6m): 1`).

24. **Icon-Only Table Actions with Portal Tooltips & `CreatePoModal` Wharf Upgrade**:
    - **Icon-Only Actions Column**: Converted `Actions` column across `InventoryOverview.tsx`, `ExpiryManagementView.tsx`, `ProductsList.tsx`, and `SalesView.tsx` to compact icon-only buttons (`w-[96px]`, `<Truck />` Reorder, `<Eye />` Details, `<Edit2 />`, `<Trash2 />`, `<Receipt />`, `<RotateCcw />`) wrapped in common `<Tooltip position="left">` bubbles.
    - **Portal-Based `Tooltip` & `SelectDropdown`**: Upgraded `Tooltip.tsx` and `SelectDropdown.tsx` to render floating popovers via `createPortal(..., document.body)` with `fixed` viewport coordinates and `z-[99999]`, preventing any clipping inside `DataTable` scroll containers or modals.
    - **Refactored `CreatePoModal.tsx`**: Fixed `preselectedProductId` synchronization via `useEffect` on modal open, added safe `purchasePrice` fallback, replaced legacy purple/hardcoded colors with Wharf design tokens, and reused common `Modal`, `SelectDropdown`, `Button`, and `Tooltip` components cleanly. Verified live in Chrome DevTools MCP (`menuFound: true`, 117 options unclipped).

25. **Top Header Streamlining (`Header.tsx` & `App.tsx`)**:
    - Removed the Help icon button (`HelpCircle`) and the static RBAC Switch Persona dropdown (`roleMenuOpen` / `switchRole`) from the top-right header controls (`Header.tsx`) and removed the `onOpenHelp` prop from `<Header />` in `App.tsx`. Help & Support remains accessible via the sidebar Account section, and dynamic RBAC will be wired separately. Verified live via Chrome DevTools MCP (`hasHelpBtn: false`, `hasPersonaBtn: false`).
- Removed `New Sale (POS)` button from `Header.tsx` and unused `onOpenPos` / `onOpenAddProduct` props from `<Header />` in `App.tsx`, leaving only the search bar, notifications, theme toggle, and user profile pill.

26. **Returns & Refunds Common Module Alignment (`ReturnsView.tsx`)**:
    - Replaced raw `<input>` in Step 1 invoice lookup with common `SearchInput` (preserving `max-w-md` width and adding `Enter` key submit).
    - Replaced legacy purple `#7866F5` `Find Bill` button and hardcoded `Approve & Issue Refund` button with common `Button` (`variant="brand"` `#F4C24A` and `variant="destructive"`).
    - Converted the Processed Returns & Refund Audit Log table to master common `DataTable` (`autoFitHeight={true}`, `infiniteScroll={true}`, scrollbar starting strictly from `<tbody>`, sticky header, and 30-char truncated `Items Returned` with `<Tooltip>`).
    - Verified live via Chrome DevTools MCP (`findBtnBg: rgb(244, 194, 74)`, `bodyHasVScroll: true`, `13` items rendered) and 0-error TypeScript build.

27. **Unified 100ms Distinct-Value Search Debounce Across Application (`SearchInput.tsx`, `ReturnsView.tsx`, `ProductsList.tsx`, `SalesView.tsx`, `CustomersView.tsx`, `PointOfSale.tsx`, `SuppliersView.tsx`)**:
    - Built `useDebouncedValue(value, 100)` hook and `onDebouncedChange` (`debounceMs = 100`, `distinctOnly = true`) directly into common `SearchInput.tsx` (exported via `common/index.ts`), ensuring whitespace-trimmed duplicate inputs never re-trigger redundant API requests.
    - Enabled automatic 100ms debounced bill lookup in `ReturnsView.tsx` as the user types (replacing blocking `alert()` calls with clean inline feedback), while keeping manual **Find Bill** trigger.
    - Standardized all search views (`ProductsList`, `SalesView`, `CustomersView`, `PointOfSale`, `SuppliersView`) to use the same 100ms distinct-value debounce. Verified live in Chrome DevTools MCP (`autoLoadedBill: true`, `itemsVisible: true`) and 0-error TypeScript build.

28. **Merged Stock Alerts & Out of Stock Component (`StockAlertsView.tsx`, `Sidebar.tsx`, `App.tsx`)**:
    - Merged `Low Stock Alerts` and `Out of Stock` into a single sidebar navigation item (`Low & Out of Stock`) and dedicated `StockAlertsView.tsx` component (`case 'low_stock':` and `case 'out_of_stock':` in `App.tsx`).
    - Excluded `All Inventory Products`, `Manual Audits`, and `Movement Ledger` tabs (handled exclusively in `InventoryOverview.tsx`).
    - Implemented 5 sub-tabs via master `SegmentTabs`: `All Alerts`, `Out of Stock`, `Low Stock Products`, `Out of Stock ≤ 1 Month`, and `Out of Stock > 1 Month`.
    - Added toolbar with 100ms distinct-value debounced `SearchInput`, **Products Category** `SelectDropdown`, **Supplier / Vendor** `SelectDropdown`, and **Rx / OTC Priority** `SelectDropdown`.
    - Reused master `DataTable` (`autoFitHeight`, `infiniteScroll`, tbody-anchored scrollbar, icon-only `Actions` with portal `<Tooltip>`). Verified live in Chrome DevTools MCP (`All Alerts: 4`, `Out of Stock: 2`, `Low Stock Products: 2`) and 0-error TypeScript build.

29. **Catalog vs List Mode in Products (`ProductsList.tsx`)**:
    - Implemented dual view modes (`List` default vs `Catalog`) switchable via common `SegmentTabs`.
    - In Catalog mode, displays category pills (`Everything`, etc.), responsive product cards grid matching Ignara (`.pgrid` / `.ptile`), `.ptile__art` visual glow container, Rx indicators, stock badges, batch velocity, margin % chips, and quick action overlays.

30. **Standardized Search Bar Width & Dropdown Height Unification (`SearchInput.tsx`, `SelectDropdown.tsx`, `Button.tsx`, `ProductsList.tsx`)**:
    - **Unified 40px Standard Height**: Configured matching explicit heights for all sizes across `SearchInput`, `SelectDropdown`, and `Button`: `xs` = `h-8` (32px), `sm` = `h-9` (36px), `md` = `h-10` (40px, default), `lg` = `h-11` (44px). Both `<SearchInput>` and `<SelectDropdown>` trigger buttons compute to the exact same 40px height.
    - **Standardized Search Bar Width ($\le 300px$)**: Enforced `max-w-[300px]` and `style={{ maxWidth: '300px' }}` across `SearchInput.tsx`, removing wide column spans (`lg:col-span-2`) and wide containers across `ProductsList`, `Header`, `CustomersView`, `StockAlertsView`, `ReturnsView`, `SuppliersView`, and `PointOfSale`.
    - **Ignara-Style Flex Toolbar**: Refactored `ProductsList.tsx` into a responsive flex toolbar (`flex flex-wrap items-center gap-3`) with `SearchInput` (max-width 300px), category dropdown, stock status dropdown, and right-aligned sort dropdown, all verified live at 40px height with 0 TypeScript build errors and passing server compliance tests.

31. **Dedicated `UpcomingProductsView` Component (`UpcomingProductsView.tsx`, `App.tsx`, `Sidebar.tsx`)**:
    - Replaced the fallback to generic `InventoryOverview` with a dedicated, focused `UpcomingProductsView.tsx` component mounted on `case 'upcoming':` in `App.tsx`.
    - **Upcoming-Oriented Mini KPI Cards**: Displays real-time metrics for Pipeline SKUs (6 items), Inbound Units (295 units on order), Customer Pre-Orders (74 reserved), Total Pipeline Value (₹605.7k retail value), and Arriving ≤ 7 Days (5 inbound shipments).
    - **Upcoming-Oriented SegmentTabs**: Master tabs for `All Upcoming (6)`, `Arriving Soon (≤ 7 Days) (5)`, `In Transit / PO Pipeline`, `New Market Launches`, and `Pre-Orders Open`.
    - **Upcoming-Oriented Filters**: Includes 300px max-width `SearchInput`, **Products Category** `SelectDropdown`, **Supplier / Manufacturer** `SelectDropdown`, **Arrival Window / Launch ETA** `SelectDropdown`, and **Sort** `SelectDropdown`.
    - **Dedicated Pipeline Columns & Zero-Scroll Layout**: Rebalanced table columns into 8 proportional slots (`w-[230px]` Product Details, `w-[120px]` Category, `w-[150px]` Supplier & Source, `w-[140px]` Arrival ETA, `w-[180px]` Pipeline & Pre-orders progress bar, `w-[100px]` Price, `w-[120px]` Stage, `w-[88px]` Actions), totaling 1128px and eliminating the horizontal scrollbar so all action buttons are 100% visible on screen (`hasHorizontalScroll: false`).
    - **Dual View Modes (List Table vs Cards Grid)**: Added top-right header `SegmentTabs` (`List` default vs `Cards` mode) displaying 3-column frosted pipeline cards with pre-order booking meters, ETA pills, PO links, and one-click pre-order triggers.
    - **Harmonized Spacing with Expiry Management Reference**: Configured the master container with `p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto flex flex-col min-h-0` and header with `pb-2 border-b border-[var(--edge)] shrink-0`, providing identical 32px left/top/right padding and centered container width. Verified live in Chrome DevTools MCP matching `ExpiryManagementView`.
    - **Interactive Pre-Order & Arrival Alert Modal**: Allows staff to record customer pre-orders and SMS/WhatsApp alert registrations. Tested and verified in Chrome DevTools MCP with 0 TypeScript build errors and passing server compliance tests.

32. **Hashed Credentials, MongoDB Dual-Store, Helmet & Rate Limiting, 2FA (RFC 6238 TOTP) & Dynamic RBAC**:
    - **Bcrypt Password Hashing**: Salted bcrypt (10 rounds) hashing implemented in Mongoose User schema pre-save hook and initialization service. Credentials for Store Owner, Cashier, Inventory Manager, Viewer, and Pharmacist are stored exclusively as bcrypt hashes.
    - **Dual-Store MongoDB / JSON Persistence**: Mongoose User and Role schemas wired with automated fallback to `server/data/db.json` when a local MongoDB daemon is not running, ensuring zero downtime in dev/test while remaining 100% MongoDB production-ready.
    - **Security Hardening (Helmet & Rate Limiting)**: Integrated `helmet` with custom CORS/CSP policies and `express-rate-limit` (global 300 req/15min, strict 25 req/15min on auth and 2FA endpoints).
    - **Two-Factor Authentication (RFC 6238 TOTP)**: Implemented via `otplib` and `qrcode`:
      - `/api/v1/auth/2fa/setup`: Generates base32 secret and QR code data URL.
      - `/api/v1/auth/2fa/enable`: Validates 6-digit OTP code before enabling 2FA.
      - `/api/v1/auth/2fa/disable`: Disables 2FA upon user request.
      - Interactive Wharf modal in `ProfileView`: Displays QR code, copyable secret key, 6-digit OTP verification, and enabling/disabling controls.
      - Login 2FA Challenge: Returns `{ requires2FA: true }` and requires a valid 6-digit TOTP code before issuing a JWT token.
    - **Dynamic RBAC & Navigation Filtering**: Dynamic roles (`Store Owner`, `Super Admin`, `Manager`, `Pharmacist`, `Cashier`, `Inventory Manager`, `Viewer`, `Customer`) with discrete permissions dynamically filtering available operations and navigation sections in `Sidebar.tsx` and preventing unauthorized operations.
    - **Automated Verification**: Client TypeScript build passes with 0 errors (`npm run build`), server test suite passes 6/6 tests (`npm test`), and end-to-end 2FA verification test passed.

33. **Strict Password Policy & Secure `httpOnly` Cookie Storage (`passwordPolicy.ts`, `cookie-parser`, `api.ts`, `ProfileView.tsx`)**:
    - **Strict Password Policy**: Implemented centralized policy validator (`server/src/utils/passwordPolicy.ts` and `client/src/utils/passwordPolicy.ts`) enforcing: minimum 8 characters, at least 1 uppercase letter (`A-Z`), at least 1 lowercase letter (`a-z`), at least 1 numeric digit (`0-9`), and at least 1 special symbol (`!@#$%^&*()_+-=[]{};':"|,.<>/?~` `).
    - **Live Interactive Checklist**: Integrated a dynamic password criteria checklist in `ProfileView.tsx` with instant green checkmark indicators for each rule as the user types, disabling submission until all 5 criteria are fulfilled.
    - **`httpOnly` Cookie JWT Storage**:
      - Installed and registered `cookie-parser` on Express backend.
      - Enabled CORS `credentials: true` for cookie transmission.
      - On `/auth/login`, `/auth/switch-role`, and `/auth/change-password`, JWT tokens are set as secure `httpOnly`, `SameSite=Lax`, 30-day cookies (`token`).
      - On `/auth/logout`, `res.clearCookie('token')` safely expires the session cookie.
      - On `/auth/me`, authenticated user identity is resolved directly from `req.cookies.token`.
      - Frontend `fetchApi` updated with `credentials: 'include'` for automatic browser cookie transmission on every request.
    - **End-to-End Automated Verification**: Verified all 5 negative test cases (too short, missing uppercase, missing lowercase, missing number, missing symbol) correctly return HTTP 400 with granular rejection messages, while valid passwords are accepted, hashed with bcrypt (10 rounds), and re-issued with updated `httpOnly` cookies. Server compliance tests pass 6/6 and client build completes with 0 errors.

34. **Password Policy Hints, Mandatory Current Password, 2FA Authenticator Password Verification & Forgot Password Recovery (`SettingsView.tsx`, `ProfileView.tsx`, `LoginView.tsx`, `auth.ts`)**:
    - **Password Policy Checklist & Real-Time Hints**: Integrated live visual checklist showing all 5 policy criteria (≥8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special symbol) with reactive green checkmarks across `SettingsView.tsx`, `ProfileView.tsx`, and `LoginView.tsx`.
    - **Mandatory Current Password Enforcement**: Both frontend and backend strictly require `currentPassword` before allowing a password change. Submit buttons remain disabled until `currentPassword` is provided, all 5 criteria are satisfied, and confirmation matches. Backend verifies existing password hash with bcrypt before proceeding.
    - **2FA Authenticator Verification for Password Change**: For Store Owner, Cashier, or any staff member with 2FA enabled, changing the password prompts a 6-digit Authenticator verification modal. The backend `/api/v1/auth/change-password` endpoint verifies the TOTP code against the user's 2FA secret before updating and re-hashing the password with bcrypt (10 rounds).
    - **Forgot Password Recovery via Authenticator OTP**: Re-engineered the Forgot Password modal in `LoginView.tsx` into a 2-step Authenticator recovery workflow:
      - Step 1: Input registered terminal email.
      - Step 2: Input 6-digit OTP from Authenticator app (Google Authenticator, Microsoft Authenticator, Authy, or 1Password), new password with live 5-criteria checklist, and password confirmation.
      - Backed by backend `/api/v1/auth/reset-password` endpoint verifying the TOTP code against the account's 2FA secret, validating the 5 policy criteria, and saving the new bcrypt-hashed password.
    - **Security Advisory Note under 2FA Section**: Added a prominent security advisory note directly beneath the Two-Factor Authentication header in both `SettingsView.tsx` and `ProfileView.tsx`:
      > *Note: It is strongly recommended to enable Two-Factor Authentication (2FA) for heightened pharmacy terminal safety. Once enabled, whenever you change your password or recover a forgotten password, you must verify your identity using your Authenticator app (Google Authenticator, Microsoft Authenticator, Authy, or 1Password).*
    - **Verification**: Verified via end-to-end integration tests: client production build completes with 0 errors, backend compliance test suite passes 6/6 tests, and live server endpoints validated.

35. **Public Directive: Modern Pharmacy E-Commerce Storefront (`PublicStorefront.tsx` & Module Suite)**:
    - **Public Directive & Navigation Architecture**: Built the complete end-user public storefront inspired by modern Dribbble pharmacy e-commerce references (`shots/27032023`, `shots/27159108`). Easily switchable between Public Storefront and Internal Staff Terminal via dedicated triggers in Header, Sidebar, and Public Header.
    - **Medicines & Daily Goods Catalog (`PublicProductGrid.tsx`, `ProductDetailModal.tsx`)**: Real-time product browsing directly linked to backend inventory, category filtering, search, OTC / Rx tags, savings calculations, stock checks, and rapid quantity steppers.
    - **Interactive Cart & Slide-Over Drawer (`PublicCartDrawer.tsx`)**: Slide-over drawer with item modifiers, dynamic free-delivery progress bar (target ₹499), promo coupons (`MEDI15`, `FREESHIP`), and Rx warning alerts.
    - **Dedicated Checkout Component (`PublicCheckout.tsx`)**: 5-step comprehensive checkout with saved/new address management, doctor prescription upload (JPG, PNG, PDF up to 15 MB), delivery slot selection (Express 2-hr, Standard Tomorrow, Evening), multi-tender payments (Instant UPI QR simulation, Cards, COD), and direct POS backend order settlement.
    - **Real-Time Live Order Tracker (`PublicOrderTracker.tsx`)**: Visual 5-stage progress indicator (Placed -> Verified -> Cold-Chain Packed -> Out for Delivery -> Delivered), live rider contact details, animated route map GPS, itemized receipt, and printable tax invoice cash memo.
    - **Customer Profile & Health Hub (`PublicUserProfile.tsx`)**: Patient dashboard with profile editor, saved addresses manager, past order history with tracking links, active doctor prescriptions archive, and Mediseba Club rewards tier.
    - **Multi-Method Customer Sign-In (`PublicAuthModal.tsx`)**: Authentication modal supporting 1-Click Google Sign-In, 1-Click Facebook Sign-In, Mobile / Email OTP verification with 30s resend timer, and password login.
    - **Announcements, News & Health Blogs (`PublicAnnouncementsBlogs.tsx`)**: Real-time store announcements banner, category-filtered clinical health articles written by licensed pharmacists, and full modal reader with social sharing.
    - **Photo Gallery of Events & Achievements (`PublicGallery.tsx`)**: Visual grid of flagship store launches, geriatric health screening camps, WHO/GMP certifications, and state pharmacy awards with fullscreen lightbox inspection.
    - **Interactive Customer Support Chatbot (`PublicChatbot.tsx`)**: Floating pharmacy AI health assistant answering queries about prescriptions, 2-hour delivery, OTC recommendations, and seamless handoff to WhatsApp.
    - **Direct WhatsApp Care Desk Link**: Floating and header direct links connecting patients with the licensed pharmacist on duty.
    - **Categorized FAQs & Legal Compliance (`PublicFaq.tsx`, `PublicLegal.tsx`)**: Searchable accordion FAQs and statutory legal policies covering Drugs and Cosmetics Act 1940, Schedule H rules, and HIPAA/DISHA data protection.
    - **Verification**: Production client build passes with 0 errors (`✓ built in 3.02s`), server test suite passes 6/6 tests.

36. **Architectural Separation: Public Storefront Directive vs. Restricted Management Dashboard (`App.tsx`, `PublicStorefront.tsx`, `Header.tsx`, `Sidebar.tsx`, `LoginView.tsx`)**:
    - **Complete Domain Decoupling**: Separated the consumer-facing pharmacy e-commerce experience from the internal operations/auditing terminal. The root application (`App.tsx`) now manages an explicit top-level `viewMode: 'public' | 'staff'`, defaulting directly to `'public'` on `http://localhost:3000/`.
    - **Isolated Public Directive (`<PublicStorefront />`)**: End-user customers exclusively see the public storefront (Medicines & Daily Goods browsing, Cart drawer with ₹499 free shipping meter, Checkout, Order Tracker, Customer Profile, Health Blogs, Photo Gallery, FAQs, Legal policies, and AI Chatbot). No staff navigation, POS billing, or internal management controls are visible to customers.
    - **Restricted Staff Dashboard**: The internal terminal (POS, Inventory, Expiry, Suppliers, POs, Sales, Returns, Reports/P&L, Team & Roles, Settings, Audit logs) is guarded strictly behind the authenticated staff session. Unauthenticated users switching to `'staff'` are gated by `<LoginView />` (supporting salted bcrypt hashes, 2FA TOTP verification, and dynamic RBAC).
    - **Smooth Bi-Directional Transitions**:
      - In `PublicHeader.tsx`: Discreet `Staff Portal` trigger with Lock icon in top ticker and mobile navigation switching authorized staff to the management console.
      - In `LoginView.tsx`: Prominent `Return to Public Storefront` button allowing visitors to return to shopping.
      - In `Header.tsx` & `Sidebar.tsx`: Dedicated `Public Storefront` action button and sign-out hook routing staff back to the public store.
    - **Automated Verification**: Client TypeScript production build completed with 0 errors (`✓ built in 2.12s`) and server compliance test suite passed 6/6 tests.

37. **Dedicated `/admin` Routing: URL Forward to Dashboard Login Screen & Post-Login Dashboard Navigation (`App.tsx`, `AuthContext.tsx`)**:
    - **Direct URL Route Recognition (`localhost:3000/admin`)**:
      - Integrated `parseUrlRoute()` in `App.tsx` analyzing `window.location.pathname`.
      - When accessing `http://localhost:3000/admin` (or `/admin/:tab` / `/staff`):
        - If unauthenticated (`!user`): Automatically forwards and renders the Dashboard Login Screen (`LoginView` — "Staff & Management Terminal — Internal Staff Only").
        - If authenticated: Immediately renders the internal Management Dashboard at the specified operational tab (defaults to Overview / `dashboard`).
    - **Post-Login Dashboard Navigation**:
      - Upon submitting valid credentials (e.g. `owner@mediseba.com` / `Owner@Med2026`) and completing 2FA challenge (if enabled), `handleLoginSuccess()` runs.
      - Sets active tab to `dashboard` and immediately renders the full Wharf Admin Dashboard.
    - **Deep-Linked Tab Routing & History Synchronization**:
      - Supports `/admin/${tab}` (`/admin/pos`, `/admin/inventory`, `/admin/sales`, `/admin/reports`, `/admin/staff`, `/admin/settings`, etc.).
      - Integrated `window.addEventListener('popstate')` enabling native browser Back/Forward navigation between public store and admin portal.
    - **Verification**: Verified via Chrome DevTools MCP live headless browser session: unauthenticated visits to `/admin` render the staff login screen; clicking "Sign In to Terminal" immediately navigates to the dashboard; visiting `/` renders the Public Storefront; clicking "Staff Portal" transitions to `/admin`. Production build passes with 0 errors (`✓ built in 6.45s`) and server tests pass 6/6.

38. **Public Home Screen Evolution: Dribbble Pharmacy Aesthetics & Reference Integration (`PublicHero.tsx`, `PublicFlashDeals.tsx`, `PublicAboutSection.tsx`, `PublicContactCallout.tsx`, `PublicContactModal.tsx`, `PublicFooter.tsx`, `PublicHeader.tsx`, `PublicStorefront.tsx`)**:
    - **Luxury Forest Emerald Hero Container (Dribbble Shots 27159108 & 27170178)**:
      - Transformed hero card into a 32px rounded container with deep pine/forest emerald gradient (`#123830` to `#0A201B`), subtle radial glow, and watermark typography.
      - Top announcement pill with `MEDI15` 15% discount code and free delivery indicator.
      - Bold headline: *"Premium Health Essentials at your Doorstep"* with dual CTAs (`Shop Wellness →` and `Upload Prescription 📄`).
      - Clinical specialist hero graphic with floating trust proof cards: **"98% Customer satisfaction rating across 50,000+ orders"** with patient avatar stack, and **"2-Hour Delivery Active in Mumbai"**.
      - 8-Pill circular category discovery showcase (Vitamins, Personal Care, Baby Care, Supplements, Skin Health, Medicines & Rx, Diabetic Care, First Aid & Devices).
    - **Flash Sale & Today's Best Deals Suite (`PublicFlashDeals.tsx`)**:
      - Live countdown timer ("Ends in: 04h : 28m : 15s") and high-converting deal cards with discount badges (`20% OFF`), wishlist hearts, rating stars (★ 4.8), strikethrough pricing, and interactive quantity steppers.
      - Dual promotional feature banners: *"Save up to 35% on Curated Wellness Bundles"* and *"Get 25% OFF Your First Order (Code: FIRST25)"*.
      - Trusted pharmaceutical manufacturers brand bar (Cipla, Sun Pharma, Dr. Reddy’s, Abbott, Himalaya, Torrent, Zydus, Dabur).
    - **Comprehensive "About Us" Section (`PublicAboutSection.tsx` from `hirelabour.netlify.app` reference)**:
      - 2-Column layout: High-resolution compounding dispensary visual with **"15+ Years of Clinical Excellence"** golden badge and WHO-GMP / DCGI seals.
      - Narrative detailing Mediseba's clinical dispensing heritage, cold-chain biologics, and 2-hour neighborhood delivery.
      - 4-Card *"Why Choose Us?"* feature grid: Free Pharmacist Support, Exclusive Refill Offers, Expert Clinical Team, and Trusted Cold-Chain Delivery.
      - Verified Patient & Doctor Reviews showcase (5-star ratings from chronic patients, consulting cardiologists, and mothers).
    - **"Have Any Query? Feel Free to Contact / Get in Touch" Callout (`PublicContactCallout.tsx`)**:
      - Full-width modern banner with 24/7 clinical care headline, "Get in Touch" modal launcher, and direct WhatsApp care desk link.
    - **Interactive Pharmacist Care Desk Modal (`PublicContactModal.tsx`)**:
      - Frosted dialog modal with inquiry nature selector (Prescription Refill, Dosage Interactions, Cold-Chain Biologics, Generic Formulations, Supermart Provisions), direct phone hotline (`+91 98200 11111`), WhatsApp integration, and automated submission confirmation (`MED-INQ-XXXX`).
    - **Upgraded 4-Column Footer (`PublicFooter.tsx` from `hirelabour.netlify.app` reference)**:
      - Col 1: Mediseba brand, statutory drug licenses (MH-20B-99214 & MH-21B-99215), PCI registration, and social media icons (𝕏, Facebook, LinkedIn, Instagram, WhatsApp).
      - Col 2: Get in Touch (Flagship store address, care email, 24/7 hotline, emergency dispensing hours).
      - Col 3: Quick Links (Shop, About Us, Track Live Order, Health Blogs, Store Gallery, FAQs, Terms & Conditions, Privacy Policy).
      - Col 4: Our Newsletter (Subscription field with instant positive feedback state).
    - **Automated Verification**: Client TypeScript production build completed with 0 errors (`✓ built in 25.11s`), server compliance test suite passed 6/6 tests, and interactive UI validated via Chrome DevTools MCP.

39. **Dedicated Public Pages & Curated Home Page Separation (Dribbble MediHeal & hirelabour.netlify.app Alignment)**
    - **Curated Public Home Page (`PublicHomeView.tsx`)**:
      - Strictly adheres to user constraint: Home page does not dump the 120-item products catalog.
      - Hero card in deep forest emerald (`#163F3A`) matching Dribbble shot `dribbble.com/shots/27170178-Online-Pharmacy-Website` (MediHeal): female doctor specialist visual, "PHARMACY" watermark, "Your Trusted Online Pharmacy for Every Need" headline, rating badge ("4.9/5 Rated by 50,000+ satisfied families"), and floating product pill ("Quantrox Nutrition Acid").
      - "Shop by Category" card row (Personal Care, Diabetic Care, Supplements, Medical Devices, Baby Care, Vitamins) with "View Category →" linking to the dedicated Products collection page.
      - "Todays Best Deals" section featuring 4 curated deal cards with Save ₹ badges, star ratings, prices, and Add to Cart steppers.
      - Dual middle promotional cards: "Maternal Wellness & Baby Care" (16% discount) and "Migraine & Chronic Pain Relief" (20% discount).
      - "Recent Formulations" section with 4 curated recommendations and "View all products →" link to catalog.
      - "What our Customers say" testimonial cards (2 verified customer reviews).
      - "Have Any Health or Medicine Query? Feel Free to Get in Touch!" callout banner.
    - **Dedicated Products Collection Page (`PublicProductsCatalogView.tsx`)**:
      - Breadcrumb banner ("Home / Products Collection"), complete search input (name, brand, salt, SKU).
      - OTC / Rx filter toggles, category pills, sorting dropdown (Most Popular, Price: Low to High, Price: High to Low, Name: A to Z).
      - Displays all 120 formulations with price, mrp, discount %, stock badge, and interactive Add to Cart / Stepper controls.
    - **Dedicated "About Us" Page (`PublicAboutView.tsx`)**:
      - Grounded in live Chrome DevTools MCP inspection of `hirelabour.netlify.app/about`.
      - Breadcrumb banner ("Home / About Us").
      - "Who We Are?" and "How We Do It?" dual narrative cards with compounding dispensary visual and 3-stage pharmacovigilance protocol.
      - Key Numerical Milestones counter: 10,000+ Genuine Formulations, 125,000+ Prescriptions Dispensed, 50,000+ Happy Families, 18+ Pharmacy & Quality Awards.
      - "Our Professional Team" clinical showcase (Dr. Enzo Fernandez, Sneha Kulkarni, Rahul Deshmukh, Manish Pandey) with photos, licenses, and roles.
      - "Our Clinical Advantages" 4-card feature grid (Highly Secured Formulations, Trusted Clinical Pharmacists, Exclusive Chronic Refill Savings, Free 24/7 Clinical Support).
      - "Have Any Health or Medicine Query? Feel Free to Get in Touch!" callout banner.
    - **Dedicated Gallery Component (`PublicGallery.tsx`)**:
      - Category filters (All, Flagship Stores, Medical Camps, Awards & Accreditations, CSR & Community), lightbox view, and event captions.
    - **Dedicated FAQ Component (`PublicFaq.tsx`)**:
      - Searchable, categorized accordions with direct WhatsApp/Call pharmacist desk prompt.
    - **Dedicated Legal Component (`PublicLegal.tsx`)**:
      - Tabbed compliance layout for Terms of Service (Drugs and Cosmetics Act 1940) and Privacy Policy (DPDP Act 2023).
    - **Clean Routing & Verification**:
      - `PublicStorefront.tsx` cleanly routes between tabs (`home`, `products`, `about`, `gallery`, `faq`, `terms`, `privacy`, `contact`, `track_order`, `checkout`, `profile`).
      - Client TypeScript build passed with 0 errors (`✓ built in 2.22s`), server test suite passed 6/6 tests, and headless browser navigation verified across all pages.

40. **Streamlined Public Header & Footer Consolidation**
    - **Header Navigation Streamlining (`PublicHeader.tsx`)**:
      - Removed search bar from top desktop header and mobile menu to create an uncluttered, spacious, luxury aesthetic.
      - Streamlined header menu strictly to 4 primary items: **`Home`**, **`Product`**, **`About Us`**, and **`Contact`**.
      - Preserved cart drawer trigger and customer profile/sign-in controls.
    - **Footer Comprehensive Links Consolidation (`PublicFooter.tsx`)**:
      - Re-routed all secondary discovery links to the Quick Links column in the footer: `Home`, `Product Catalog`, `About Us`, `Contact Pharmacist Desk`, `Track Live Order`, `Health Blogs & News`, `Store Gallery & Events`, `Frequently Asked Questions`, `Terms & Conditions`, and `Privacy Policy (DISHA)`.
    - **Verification**: Client build passed with 0 errors (`✓ built in 1.55s`), server tests 6/6 passed, and live interactive state confirmed via Chrome DevTools MCP snapshot.

41. **Dedicated "Contact Us" Component Architecture (`PublicContactView.tsx` from Dermaestique Reference)**
    - **Page Header & Breadcrumbs**: `Home / Contact` breadcrumbs, clinical helpline badge, and clear responsive introduction.
    - **4-Card Contact Info Suite**:
      - Location Card (Worli Sea Face, Mumbai Central + Google Maps link).
      - Phone Hotline Card (`+91 98200 11111` + Call Pharmacist Now).
      - Email Desk Card (`care@mediseba.com` + direct mailto link).
      - Operating Hours Card (7:00 AM – 11:30 PM + 24x7 Emergency Refill status indicator).
    - **Dual-Column Layout (Matching `cosmetics-website.../contact` Reference)**:
      - **Left Column**:
        - High-resolution clinical laboratory compounding image with DCGI/WHO-GMP certification seal.
        - Direct WhatsApp Instant Support Card with pulsing green status dot (`INSTANT SUPPORT • Online Now`) and `DIRECT WHATSAPP (+91 98200 11111)` button.
        - Emergency safety dispatch notice (108/112 ambulance guidelines).
      - **Right Column ("Send us a Message" Form)**:
        - Real-time character counters & field validation: Name (`Min 3 characters (X/3)`), Email (format check), Subject dropdown, Phone (`+91` prefix, `10-digit mobile (X/10)`), and Message (`Min 10 characters (X/10)`).
        - Optional doctor prescription/document file attachment.
        - Animated loading submission yielding verified reference code confirmation (`MED-MSG-XXXXXX`) with reset option.
        - Statutory data privacy note under Drugs & Cosmetics Act 1940 and DPDP Act 2023.
    - **Embedded Google Maps Studio Location**:
      - Interactive Google Maps embed iframe with direct "Open Google Maps" link.
    - **Verification**: Client build passed with 0 errors (`✓ built in 1.74s`), server tests 6/6 passed, and end-to-end form dispatch verified in live headless browser.

42. **Slide-over Cart Drawer, Smooth Gallery Filtering, Luxury Auth Modal, "Why Choose Us", & "Coming Soon" (`cosmetics-website...` & `hirelabour.netlify.app` References)**
    - **Slide-Over Cart Drawer Animation (`PublicCartDrawer.tsx`)**:
      - Grounded in `https://cosmetics-website-yk7m-lsf28jled-self-d897.vercel.app/` bag dialog interaction.
      - Hardware-accelerated slide-over transition with custom cubic-bezier spring curve (`duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`, `shadow-[-30px_0_70px_rgba(0,0,0,0.45)]`).
      - Preserved DOM hierarchy during close animations with persistent backdrop opacity fade (`transition-opacity duration-500 ease-out`).
      - Interactive live Free 2-Hour Delivery Progress Meter (threshold ₹500, dynamic remaining balance calculation, animated green bar).
      - Quantity steppers, line item removal, promo code input (`MEDI15`), and smooth transition trigger to Checkout.
    - **Smooth Gallery Filter Animation (`PublicGallery.tsx`)**:
      - Filter chips displaying live item count badges (`All (8)`, `Flagship Stores (2)`, `Medical Camps (2)`, `Awards & Accreditations (2)`, `CSR & Community (2)`).
      - Smooth cascading entry animation on filter selection (`animate-in fade-in-50 zoom-in-98 duration-500 ease-out` with staggered `animationDelay: ${idx * 60}ms`).
      - Lightbox modal with image zoom, high-res previews, and event captions.
    - **Generous Spacing & Vertical Rhythm Across Public Views**:
      - Standardized generous section gaps across `PublicHomeView.tsx`, `PublicCheckout.tsx`, `PublicGallery.tsx`, `PublicContactView.tsx`: `py-10 sm:py-16`, `space-y-16 sm:space-y-24`, and responsive grid gaps `gap-6 sm:gap-8 lg:gap-10`.
    - **"Why Choose Us" Component (`PublicWhyChooseSection.tsx`)**:
      - Grounded in `https://hirelabour.netlify.app/` reference.
      - 6 feature advantage cards: Free Clinical Support (24/7 Helpline), Exclusive Refill Savings (Up to 25% OFF), Expert Clinical Team (15+ Years Experience), Trusted Cold-Chain Delivery (2-Hour Guarantee), 100% Genuine DCGI Formulations (Zero Counterfeits), Customer Satisfaction Guarantee (99.8% Accuracy).
      - 4 numerical milestone counters: 10,000+ Formulations, 125,000+ Orders Dispensed, 50,000+ Happy Families, 15+ Years Clinical Practice.
    - **Dedicated "Coming Soon" Products Component (`PublicComingSoon.tsx`)**:
      - 4 upcoming formulations under DCGI clearance and bio-import stages (Insulin Degludec, DermaBotanic Ceramide-3, GlucoSoothe Botanical, NanoZinc Pediatric).
      - Category filter pills, expected arrival dates, indication notes, expected MRP.
      - Interactive "Notify Me" priority alert modal with WhatsApp/Email reservation.
    - **Luxury Patient Sign-In & Registration Modal (`PublicAuthModal.tsx`)**:
      - Smooth scale-in backdrop modal dialog (`ease-[cubic-bezier(0.16,1,0.3,1)]`).
      - Dual tab switcher: "Sign In" vs "New Patient Registration".
      - 1-Click Social Sign-in (Google, Facebook).
      - Mobile OTP flow with 6-digit input and countdown timer.
      - Email & password authentication tab.
      - 1-Click Demo Patient shortcut ("Aarav Mehta").
    - **Dedicated Checkout Component (`PublicCheckout.tsx`)**:
      - 4 structured steps: Delivery Address, Doctor Prescription upload (up to 15 MB), Delivery Speed & Slot (Express 2-hr, Morning, Evening), Payment Method (UPI QR, Card, COD).
      - Dynamic financial summary with coupon discount, GST breakdown, and encrypted SSL seal.
    - **Verification**: Clean Vite client build with 0 errors (`✓ built in 13.82s`), 6/6 server compliance tests passing, and end-to-end interactive verification via Chrome DevTools MCP.

43. **Dedicated Checkout Modal Dialog, Common Design System Modules (`SelectDropdown`, `SearchInput`), & Footer Streamlining**
    - **Dedicated Checkout Modal Dialog (`PublicCheckoutModal.tsx`)**:
      - Built interactive luxury modal dialog wrapping the full 4-step checkout flow using the master `Modal` component (`maxWidth="4xl"`).
      - Directly accessible from the cart drawer via **"Proceed to Checkout Dialog"** without losing the patient's current browsing page.
      - Includes quick-switch action to "Open in Full Page", saved address cards, doctor prescription verification, delivery speed options, payment tender selection, and live order placement.
    - **Slide-Over Bag Drawer Click Isolation (`PublicCartDrawer.tsx`)**:
      - Hardened backdrop overlay and container with `visible pointer-events-auto` when open and `invisible pointer-events-none opacity-0` when closed.
      - Guarantees that zero clicks to the header shopping bag icon or underlying page elements are intercepted or blocked.
    - **Universal Adoption of Common Modules Across Public Views**:
      - **`SelectDropdown`**: Replaced native `<select>` dropdowns across `PublicCheckout.tsx` (address tag type), `PublicProductsCatalogView.tsx` (catalog sort), `PublicProductGrid.tsx` (grid sort), `PublicContactView.tsx` (inquiry subject), and `PublicContactModal.tsx` (inquiry topic).
      - **`SearchInput`**: Integrated master debounced `SearchInput` component with clear button across `PublicProductsCatalogView.tsx` and `PublicFaq.tsx`.
    - **Footer Simplification & Social Links Standardization (`PublicFooter.tsx`)**:
      - Removed duplicate `Track Live Order` and `Privacy Policy (DISHA)` from the Quick Links column.
      - Standardized social media icons row strictly to 4 platforms: **Instagram**, **Facebook**, **X (Twitter)**, and **LinkedIn** using crisp, responsive SVGs styled with `#F4C24A` hover tokens.
    - **Verification**: Clean Vite production build with 0 errors (`✓ built in 6.11s`), 6/6 server tests passing, and verified live via headless Chrome snapshots.

44. **No-Registration Frictionless Authentication, Modern Animated Modals Everywhere, Common Accordion & HireLabour Gallery**
    - **Zero-Registration Frictionless Authentication (`PublicAuthModal.tsx`)**:
      - Removed the separate "New Patient Registration" tab and complex register form.
      - Sign-in methods streamlined to:
        1. **1-Click Social Sign-In**: Google ("Continue with Google") and Facebook ("Continue with Facebook").
        2. **Mobile OTP with Patient Name**: User enters their **Full Name** and **Mobile Number** directly. On OTP verification (with demo preset `123456`), the patient session is created/logged in instantly.
        3. **1-Click Demo Patient**: Instant login as "Aarav Mehta".
    - **Modern Animated Modals Everywhere (Bidirectional GSAP)**:
      - Refactored all public layout modals to utilize the master `Modal` component (`client/src/components/common/Modal.tsx`):
        - `PublicAuthModal.tsx`
        - `PublicContactModal.tsx`
        - `ProductDetailModal.tsx`
        - `PublicCheckoutModal.tsx`
      - Guarantees modern buttery-smooth GSAP spring scale-in and fade-in on OPEN, and smooth scale-down and fade-out on CLOSE across the entire application without abrupt unmounting.
    - **Universal Common Module Accordion Integration (`PublicFaq.tsx`)**:
      - Replaced custom FAQ open/close state with the master `Accordion` component (`client/src/components/common/Accordion.tsx`) utilizing `variant="card"`.
    - **HireLabour Gallery Architecture & Real-time Filtering (`PublicGallery.tsx`)**:
      - Grounded in live inspection of `https://hirelabour.netlify.app/gallery`.
      - **Top Sub-Banner**: Added dark hero banner with breadcrumbs (`OUR GALLERY`, `Home / Gallery`).
      - **Centered Filter Navigation**: Clean centered filter pill bar with dynamic item count badges (`All (9)`, `Flagship Stores (3)`, `Medical Camps (2)`, `Awards & Accreditations (2)`, `CSR & Community (2)`).
      - **Card Hover Overlay**: Translucent dark overlay with circular zoom/maximize action button sliding up on hover over an `aspect-[16/11]` image with smooth zoom.
      - **Rich Content & Lightbox**: Expanded gallery dataset from 6 to 9 realistic pharmaceutical items, verified real-time category filtering and animated Lightbox modal dialog.
    - **Verification**: Clean Vite client build with 0 errors (`✓ built in 2.75s`), 6/6 server compliance tests passing, and end-to-end interactive verification via Chrome DevTools MCP.

45. **SegmentTabs Tab Pill Translate Animation, Dedicated Products Infinite Scroller, Modal Deduplication, Animated Numerical Counter, & Fluid Gallery Filtering**
    - **`SegmentTabs` Master Pill Translate Animation (`PublicProductsCatalogView.tsx` & `PublicGallery.tsx`)**:
      - Replaced raw button groups with the common master `SegmentTabs` component (`client/src/components/common/SegmentTabs.tsx`) featuring its hardware-accelerated fluid magnetic translate animation (`cubic-bezier(0.16, 1, 0.3, 1)` compositor thread translation with amber `#F4C24A` brand pill).
      - Applied to prescription filters (`All | OTC Only | Rx Only`) in the product catalog and category filters (`All | Flagship Stores | Medical Camps | Awards & Accreditations | CSR & Community`) with count badges in the gallery.
    - **Compact Product Cards & Dedicated On-Demand Infinite Scroller (`PublicProductsCatalogView.tsx`)**:
      - Reduced product card width and height into a high-density, proportional 5-column responsive grid (`grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5`) with compact padding (`p-3.5`), reduced image aspect ratio (`aspect-[16/11]`), tighter typography, and compact action controls.
      - Constrained scrolling directly to the products viewport (`max-h-[calc(100vh-270px)] overflow-y-auto pr-1`) so the outer DOM does not scroll endlessly.
      - Integrated on-demand Infinite Scroller: loads initial 15 items, then streams in 15 more on scroll via `IntersectionObserver` sentinel with a loader indicator, preventing all 120 products from loading simultaneously.
      - Added staggered GSAP entrance animation for smooth transitions when filters change.
    - **Modal Popup Animation Deduplication (`client/src/components/common/Modal.tsx`)**:
      - Resolved duplicate/stuttering animations in `Modal.tsx` by adding `hasAnimatedRef` and `openTimelineRef` guards, explicitly killing prior tweens via `gsap.killTweensOf([backdrop, dialog])` and stopping redundant execution.
      - Added proper ARIA semantics (`role="dialog"`, `aria-modal="true"`).
    - **Animated Numerical Milestone Counter (`client/src/components/common/AnimatedCounter.tsx`)**:
      - Created common `AnimatedCounter` component using `IntersectionObserver` and smooth cubic ease-out `requestAnimationFrame` counting with Indian locale formatting (`toLocaleString('en-IN')`).
      - Integrated into `PublicWhyChooseSection.tsx` (`10,000+`, `1,25,000+`, `50,000+`, `15+`).
      - Integrated into `PublicAboutView.tsx` (`10,000+`, `1,25,000+`, `50,000+`, `18+`).
    - **Fluid Gallery Filter Transitions (`PublicGallery.tsx`)**:
      - Modeled after `https://hirelabour.netlify.app/gallery`.
      - Integrated master `SegmentTabs` with brand pill and dynamic category counts.
      - Added fluid staggered scale and upward glide animation via GSAP (`opacity: 0, scale: 0.92, y: 20` to `opacity: 1, scale: 1, y: 0, duration: 0.42, stagger: 0.05, ease: 'power3.out'`) on category switch, eliminating abrupt DOM flashes.
    - **Verification**: Clean Vite client build with 0 errors (`✓ built in 7.89s`), 6/6 server compliance tests passing, and end-to-end interactive verification via Chrome DevTools MCP.

46. **2-Column Products Architecture, Left Sticky Filter Sidebar, Universal Light Mode & Mobile Drawer**
    - **2-Column Responsive Products Architecture (`PublicProductsCatalogView.tsx`)**:
      - Transformed the full products catalog into an enterprise-grade 2-column layout (`flex flex-col lg:flex-row gap-6 lg:gap-8 items-start`):
        1. **Left Column (Sticky Desktop Sidebar / Mobile Drawer, `lg:w-72 xl:w-80 shrink-0`)**:
           - **Header**: "Filter & Refine" with live active filter count pill and instant "Reset All" button.
           - **Prescription Requirement**: Master `SegmentTabs` (`All | OTC Only | Rx Only`) with fluid magnetic brand pill indicator.
           - **Formulation Categories**: Clean vertical list with category icons, live item counts (`All Products (120)`, `Medicines & Rx (61)`, `Daily Goods (13)`, `Vitamins (8)`, `Baby Care (6)`, `Personal Care (16)`, `Devices (27)`), and active brand tinting.
           - **Price Range Filter**: Interactive range slider (₹0 - ₹5,000) with quick preset chips (`All`, `< ₹200`, `₹200 - ₹500`, `₹500 - ₹1.5k`, `₹1.5k+`) and real-time range indicator.
           - **Stock & Offers**: Dedicated checkboxes for "In Stock Only (2-Hr Delivery)" and "Special Deals (> 10% Off)".
           - **Statutory Assurance**: DCGI and registered medical practitioner prescription disclaimer badge.
        2. **Right Column (Main Catalog & Toolbar, `flex-1 min-w-0`)**:
           - Top Toolbar with full-width `SearchInput`, `SelectDropdown` sort (`Sort: Most Popular`, `Price: Low to High`, `Price: High to Low`, `Name: A to Z`), and responsive "Filters" button on mobile.
           - Active Filters Bar with individual dismissible tags (e.g. `Medicines ✕`, `Rx Only ✕`, `₹0 - ₹200 ✕`, `In Stock ✕`) and "Clear All" action.
           - Results count summary with green pulse indicator ("Showing X of Y formulations").
           - High-density responsive 3 to 4 column product grid (`grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5`).
           - On-demand infinite scroller with `IntersectionObserver` sentinel and loading indicator.
    - **Mobile Filter Drawer (`PublicProductsCatalogView.tsx`)**:
      - On `< lg` viewports, the desktop sidebar automatically hides, replaced by a prominent mobile "Filters (X active)" trigger button.
      - Clicking opens a slide-over mobile drawer with frosted backdrop, full filter options, and "Apply Filters (X Results)" action button.
    - **Universal Light Mode & Theme Switcher (`PublicHeader.tsx`, `index.css`)**:
      - Added interactive Theme Toggle button (`Moon` in light mode, glowing `Sun` in dark mode) to `PublicHeader.tsx` on both desktop and mobile drawer.
      - Polished `--backdrop`, `--card`, `--edge`, `--ink`, and `--muted` tokens in `index.css`:
        - **Light Mode**: Pristine clinical off-white background (`#F8F9FA`), pure white cards (`#FFFFFF`), high-contrast dark charcoal ink (`#111827`), soft slate text (`#64748B`), and `#E2E8F0` borders.
        - **Dark Mode**: Wharf deep charcoal night (`#141417`), frosted cards (`#1F1F24`), crisp night ink (`#F4F3EE`), and subtle glowing borders.
      - Theme state persists seamlessly in `localStorage` (`mediseba_theme`) and synchronizes with system preference fallback.
    - **Verification**: Clean Vite client build with 0 errors (`✓ built in 7.10s`), 6/6 server compliance tests passing, and end-to-end interactive verification in Chrome DevTools MCP across light and dark modes, desktop 2-column layout, and mobile drawer.

47. **Contact View Compact 2-Column Field Grouping (`PublicContactView.tsx`)**
    - **Name & Email Single-Line Grouping**:
      - Grouped `Your Name` (with min 3 char counter) and `Your Email` (with live email validity indicator) side-by-side into a responsive 2-column grid (`grid grid-cols-1 md:grid-cols-2 gap-4`).
    - **Phone Number & Message Single-Line Grouping**:
      - Positioned `Phone Number` (with `+91` badge and 10-digit counter) and `Your Message...` (with min 10 char counter and 3-row textarea) side-by-side into a responsive 2-column grid (`grid grid-cols-1 md:grid-cols-2 gap-4 items-start`).
    - **Balanced Vertical Rhythm**: Reduced vertical sprawl of the contact inquiry card, maintaining clear visual hierarchy with `Inquiry Topic / Subject` above the clinical inquiry pair, followed by optional prescription attachment and dispatch button.
    - **Verification**: Clean Vite client build with 0 errors (`✓ built in 17.57s`), 6/6 server compliance tests passing, and verified live via Chrome DevTools MCP inspection confirming identical `top` positions (`740.8px` for Name/Email and `872.9px` for Phone/Message).

48. **Contact Form Spacing & Single-Line Attach/Send, Tailwind v4 `@custom-variant dark` Fix, & Sleek Dribbble Product Cards**
    - **Contact Form Breathing Room & Single-Line Action (`PublicContactView.tsx`)**:
      - Increased vertical form row gaps (`space-y-6 sm:space-y-7` and `space-y-2` per field group) eliminating congested spacing.
      - Wrapped `Attach Doctor Prescription / Product Image` and `Send Message` into a single responsive line (`grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1`).
    - **Tailwind CSS v4 `@custom-variant dark` Class Synchronization (`index.css`)**:
      - Configured `@custom-variant dark (&:where(.dark, .dark *));` in `index.css`. Resolves the Tailwind v4 issue where `dark:` variants defaulted to OS media queries rather than the application `.dark` class, ensuring Light Mode is 100% pure light everywhere regardless of OS dark settings.
    - **SelectDropdown & SearchInput Light Mode High Contrast (`SelectDropdown.tsx`, `SearchInput.tsx`)**:
      - Upgraded `SelectDropdown` trigger and portal menu with high-contrast borders (`border-slate-300/80` in light mode, `border-white/15` in dark mode), full-width matching container, and pure white light mode backdrop (`bg-white` with `#F4C24A`/20 active highlight).
      - Upgraded `SearchInput` removing hardcoded `300px` max-width constraint, and adding clean light mode borders and subtle background tints.
    - **Shorter Sleek Product Cards (Dribbble shot 27810465, `PublicProductsCatalogView.tsx`)**:
      - Reduced overall product card height by ~35% (from ~340px down to ~229px):
        - Compact image preview height (`h-24 sm:h-26`).
        - Overlaid Rx/OTC badges and discount pills on top corners of the image container.
        - Compact single-row footer combining price (`₹100`) and Add to Bag / quantity stepper.
        - Clickable card body and image opening the comprehensive clinical details modal ([`ProductDetailModal.tsx`](file:///c:/Users/obaid/OneDrive/Desktop/AZ/Medical%20Management%20System/client/src/components/public/ProductDetailModal.tsx)) with composition, therapeutic indications, cold chain, and DCGI verification.
    - **Verification**: Clean Vite client build with 0 errors (`✓ built in 2.26s`), 6/6 server compliance tests passing, and verified live via Chrome DevTools MCP inspection.

49. **Multi-Variant Product Architecture, Compact Space-Saving Catalog, & Interactive Variety/Pack Switcher**
    - **Multi-Variant Product Architecture (`client/src/types/index.ts`, `server/src/types/index.ts`, `client/src/components/public/types.ts`)**:
      - Defined `ProductVariant` interface (`id`, `name`, `flavor`, `packSize`, `sellingPrice`, `mrp`, `discountPercent`, `stock`, `unitPriceLabel`, `isDefault`, `sku`).
      - Added optional `variants?: ProductVariant[]` and `flavors?: string[]` to `Product`.
      - Exported `getEffectiveVariants(product)` helper supporting both explicit catalog variants and dynamic fallback pack tiers (`Standard Unit`, `Duo Saver Pack (Save 6%)`, `Family Bulk Pack (Save 10%)`).
    - **Realistic Multi-Variety & Multi-Price Formulations (`server/src/data/seedProducts.ts`, `server/src/data/store.ts`)**:
      - **Daily Goods & Soaps**:
        - *Lifebuoy Total Germ Protection Soap*: 4 varieties (`Total 10 Care`, `Lemon Fresh`, `Neem & Aloe Vera`, `Cool Fresh Menthol`), and 4 pack sizes (`75g Bar` - ₹36, `125g Bar` - ₹56, `3 x 125g` - ₹155, `5 x 125g` - ₹245).
        - *Dettol Original Bathing Soap*: 4 varieties (`Original Pine`, `Skincare with Moisture`, `Cool Menthol Wave`, `Aloe Botanicals`), and 3 pack sizes (`75g Bar` - ₹42, `125g Bar` - ₹68, `Buy 4 Get 1 Free (5 x 125g)` - ₹310).
        - *Pears Pure & Gentle Bathing Soap*: 3 varieties (`Amber Pure & Gentle`, `Mint & Lemon Oil Clear`, `Soft & Fresh Mint`), and 3 pack sizes (`75g Bar` - ₹58, `125g Bar` - ₹94, `3 x 125g` - ₹265).
      - **Baby Care & Pediatric**:
        - *Huggies Complete Comfort Wonder Pants*: Sizes S, M, L, XL, and pack counts (`Pack of 42 Diapers` - ₹429, `Pack of 64 Diapers` - ₹649, `Pack of 64 Diapers (Size L)` - ₹749, `Jumbo Saver Box (96 Diapers)` - ₹1,099).
        - *Pampers All Round Protection Pants*: Sizes S, M, L, XL, and pack options (`Starter 34s` - ₹435, `Monthly Saver 62s` - ₹799, `Standard 64s` - ₹1,049, `Mega Jumbo 104s` - ₹1,399).
      - **Medicines & Pharmaceuticals**:
        - *Dolo 650mg Tablet*: `Strip of 10 Tablets` (₹22), `Strip of 15 Tablets` (₹28.50), `Value Pack of 24 Tablets` (₹46), `Clinic Dispensing Box (100 Tablets)` (₹175).
        - *Augmentin 625 Duo Tablet*: `Strip of 6 Tablets` (₹124), `Strip of 10 Tablets` (₹198.50), `Hospital Box of 30 Tablets (3x10)` (₹565).
        - *Telma 40mg Tablet*: `Strip of 15 Tablets` (₹215), `Monthly Pack of 30 Tablets (2x15)` (₹410), `Quarterly Care Box of 90 Tablets (6x15)` (₹1,180).
    - **Space-Efficient Product Catalog Layout (`PublicProductsCatalogView.tsx`)**:
      - Eliminated vertical sprawl across the catalog section:
        - Reduced catalog header banner height by over 50% (`py-5 sm:py-7` instead of `py-10 sm:py-14`).
        - Compact container margins and paddings (`space-y-4 sm:space-y-5`).
        - Dedicated high-density product grid with sleek cards (~215px height).
        - Expanded products viewport scroll container to `max-h-[calc(100vh-210px)]`.
      - **Inline Micro-Variant Chips Row on Card**:
        - Integrated ultra-compact horizontal chip selector right on the card (e.g. `[75g: ₹36] [125g: ₹56] [3 x 125g: ₹155]`).
        - Clicking immediately switches the active variant, price, MRP, and stock directly on the card without expanding card height or opening a modal.
    - **Interactive Variety & Pack Switcher in Modal ([`ProductDetailModal.tsx`](file:///c:/Users/obaid/OneDrive/Desktop/AZ/Medical%20Management%20System/client/src/components/public/ProductDetailModal.tsx))**:
      - Interactive **Variety / Fragrance / Formula** selector with active pill styling and checkmark.
      - Interactive **Pack Size & Quantity** card grid showing pack name, price, crossed MRP, discount percentage badge, and per-unit rate (e.g., `₹41.3 / 100g`, `₹1.90 / tab`, `₹10.14 / diaper`).
      - Synchronized live inventory counter, SKU, and dynamic total calculation based on quantity stepper.
    - **Multi-Variant Cart & Checkout Integration (`PublicCartDrawer.tsx`, `PublicCheckout.tsx`, `PublicCheckoutModal.tsx`, `PublicStorefront.tsx`)**:
      - Updated cart items to support compound line IDs (`${productId}::${variantId}::${flavor}`).
      - Prominently displays the selected variety and pack size label (`Variant: Total 10 Care • 5 x 125g`) in cart drawer, checkout modal, and full checkout breakdown.
      - Independent quantity steppers and deletion per variant line item.
    - **Verification**: Clean Vite client build with 0 errors (`✓ built in 2.00s`), 6/6 server compliance tests passing, and verified live via Chrome DevTools MCP inspection.

- **Phase 51: Save For Later, Luxury Bag "Add this product" Action, & Multi-Tier Loyalty Points System (Completed)**
  - **Save for Later Architecture**:
    - **Strict Isolation from Checkout**: Saved items are stored separately (`mediseba_saved_for_later` in localStorage) and are **never included** in the checkout bag, subtotal, delivery charges, or grand total calculations until explicitly moved by the user.
    - **Save for Later Actions**: Available via bookmark button on catalog cards overlay, within the product detail modal, and on every line item in the slide-over cart drawer.
    - **Dedicated Saved for Later Drawer Section**: Renders collapsible saved section in `PublicCartDrawer` with thumbnails, variant descriptors, pricing, "Move to Bag" action, and "Remove" option.
    - **Smart Checkout Suggestion Banners**: In both the Checkout Modal (`PublicCheckoutModal.tsx`) and Full-Page Checkout (`PublicCheckout.tsx`), renders a prominent suggestion card: *"Items in your Saved list ({count}) — Want to add any to this order?"* with explicit notice: *"Notice: Saved items are NOT included in your bag or total calculation until you click Add to Order below."* Includes 1-click *"Add to Order"* button that moves the item into the active cart bag and dynamically recalculates totals.
  - **Luxury Bag Action Button with "Add this product" Hover Interaction**:
    - Replaced generic text "Add" buttons across product catalog cards with a luxury golden bag button (`ShoppingBag`).
    - On hover, displays an inline label expansion to *"Add this product"* in deep emerald and a dark floating tooltip above the button.
    - Retains ultra-compact card dimensions to prevent unnecessary vertical sprawl.
  - **Customer Loyalty Points System (Earn, Redeem & Welcome Bonus)**:
    - **Points Math & Formulas (`types.ts`)**:
      - **Redemption Rate**: 5 Points = ₹1 OFF (`POINTS_PER_RUPEE = 5`).
      - **Tiered Points Earning**: Computed dynamically on the final payable order value:
        - Order value $\le$ ₹500: **3 points**
        - Order value ₹500 – ₹1,000: **5 points**
        - Order value > ₹1,000: **15 points**
      - **New Patient Welcome Bonus**: Automatically credits **50 welcome points** (worth ₹10 OFF) on account registration and login (Google, Facebook, OTP).
    - **Dynamic Redemption in Checkout**:
      - Interactive toggle checkbox in Order Breakdown: *"Redeem Loyalty Points (5 pts = ₹1 OFF) — Save ₹X.00"*.
      - Deducts points discount from grand total and caps discount to remaining balance.
      - Dynamic callout banner displaying points earned on the order with tier breakdown.
      - Automatically deducts redeemed points and credits newly earned points to customer balance upon order placement.
  - **Verification**: Clean Vite client build with 0 errors (`✓ built in 5.21s`), 6/6 server compliance tests passing, and verified live via Chrome DevTools MCP inspection.
