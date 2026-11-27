# Project Constraints

## Architecture

- Use the approved stack.
- Use modular architecture.
- Avoid unnecessary microservices.
- Maintain clear boundaries.
- Keep API contracts documented.

## Data

- Do not use floating-point money calculations.
- Maintain immutable transaction history.
- Maintain inventory movements.
- Do not hard-delete transactional records.
- Use documented correction workflows.
- Keep timestamps consistent.
- Use UTC storage.

## Inventory

- Do not allow expired stock sales.
- Do not allow quarantined stock sales.
- Do not allow blocked stock sales.
- Do not silently allow negative stock.
- Record every adjustment.
- Use FEFO by default.
- Validate stock server-side.

## Sales

- Recalculate totals server-side.
- Validate price.
- Validate discount.
- Validate tax.
- Validate payment.
- Prevent duplicate transactions.
- Use idempotency.
- Preserve completed sales.

## Security

- Enforce authorization server-side.
- Do not trust frontend permission checks.
- Protect customer records.
- Never expose secrets.
- Never log credentials.
- Validate all API inputs.
- Use secure authentication.

## UI

- Support light and dark mode.
- Responsive design.
- Accessible controls.
- No inert buttons.
- No color-only status indicators.
- Preserve form data after errors.
- Show loading, empty and error states.

## AI Agent

- Work only within approved scope.
- Do not rewrite unrelated modules.
- Do not remove tests.
- Do not disable security.
- Do not claim incomplete features are complete.
- Do not silently change architectural decisions.
- Document significant decisions.
