# Architecture

## Technology Stack

Frontend:
- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- React Router.
- Recharts.
- Lucide.

Backend:
- Node.js.
- Express.
- TypeScript.

Database:
- MongoDB.
- Mongoose.

Testing:
- Unit tests.
- API integration tests.
- E2E tests.

## Architecture Style

Use a feature/module-oriented monolith initially.

Do not introduce microservices unless
operational requirements justify them.

Modules:

- Auth.
- Users.
- Roles.
- Permissions.
- Catalog.
- Categories.
- Inventory.
- Batches.
- Purchasing.
- Suppliers.
- Sales.
- POS.
- Payments.
- Invoices.
- Returns.
- Customers.
- Subscriptions.
- Analytics.
- Settings.
- Audit.
- Notifications.

## Request Flow

Browser UI
    |
    v
API Client
    |
    v
Authenticated API Route
    |
    v
Authorization Middleware
    |
    v
Controller
    |
    v
Domain Service
    |
    v
Repository / Model
    |
    v
MongoDB

Domain services enforce business rules.

Controllers must remain thin.

## Critical Transaction Boundaries

### Sale Completion

- Validate products.
- Validate prices.
- Validate permissions.
- Validate stock.
- Validate batches.
- Validate expiry.
- Allocate batches.
- Create sale snapshot.
- Record payment.
- Create invoice.
- Create inventory movements.
- Decrement stock.

All-or-nothing wherever transaction
support is available.

### Purchase Receiving

- Validate purchase order.
- Validate quantities.
- Validate batches.
- Create batch records.
- Record movements.
- Update purchase order status.

### Returns

- Validate original sale.
- Validate return quantities.
- Record return.
- Record refund state.
- Record inventory movement.
- Update stock if appropriate.

## Transaction Strategy

Use MongoDB replica-set transactions
for environments supporting transactions.

For standalone/local environments:

- Do not pretend transactions exist.
- Document the limitation.
- Use atomic conditional updates.
- Use idempotency.
- Implement reconciliation.
- Avoid unsafe partial mutations.

## Frontend Structure

src/
  app/
    router/
    providers/
    layouts/

  components/
    ui/
    shared/

  features/
    auth/
    dashboard/
    pos/
    products/
    categories/
    inventory/
    batches/
    suppliers/
    purchasing/
    sales/
    invoices/
    returns/
    customers/
    subscriptions/
    analytics/
    settings/
    staff/

  lib/
    api/
    validation/
    utilities/

  hooks/

  styles/

  types/

## Backend Structure

src/
  config/

  middleware/

  modules/
    auth/
    users/
    roles/
    permissions/
    catalog/
    categories/
    inventory/
    batches/
    purchasing/
    suppliers/
    sales/
    payments/
    invoices/
    returns/
    customers/
    subscriptions/
    analytics/
    settings/
    audit/
    notifications/

  shared/
    errors/
    utilities/
    validation/

  jobs/

  app.ts

  server.ts

## API Conventions

- REST.
- Base path /api/v1.
- JSON.
- Standard success/error responses.
- Pagination.
- Infinite Scrolling
- Filtering.
- Sorting.
- Validation.
- Authorization.
- Idempotency for critical mutations.

## Dates

Store timestamps in UTC.

Display according to configured store timezone.

## Deployment

Separate:

- Development.
- Staging.
- Production.

CI must run:

- Lint.
- Type checking.
- Unit tests.
- Integration tests.
- Build.

Production must use:

- TLS.
- Secure secrets.
- Backups.
- Monitoring.
- Restore testing.
- Hardened database access.
