# Application Audit Prompt

Review the current implementation of
the Medical Supermart Management System.

Do not modify files immediately.

First inspect the application and identify:

## Architecture

- Modular structure.
- Separation of concerns.
- Dependency problems.
- Architectural inconsistencies.

## UI/UX

- Design consistency.
- Responsive layout.
- Accessibility.
- Dark mode.
- Functional controls.
- Loading states.
- Empty states.
- Error states.

## Backend

- API validation.
- Error handling.
- Business logic.
- Database consistency.
- Transaction boundaries.

## Security

- Authentication.
- Authorization.
- IDOR.
- Privilege escalation.
- CSRF where applicable.
- XSS.
- Injection.
- Rate limiting.
- File upload security.
- Secrets.
- Customer data exposure.

## Inventory

- Stock integrity.
- Batch integrity.
- Expiry handling.
- FEFO.
- Adjustments.
- Ledger reconciliation.

## POS

- Price calculations.
- Tax calculations.
- Discounts.
- Payments.
- Duplicate transactions.
- Concurrency.
- Failure recovery.

## Returns

- Original sale validation.
- Return quantity.
- Refund.
- Stock disposition.
- Duplicate returns.

## Testing

- Unit tests.
- Integration tests.
- E2E tests.
- Critical transaction coverage.

## Output

Provide:

1. Critical problems.
2. High-risk problems.
3. Medium-risk problems.
4. Low-risk problems.
5. Missing features.
6. Security issues.
7. Architectural issues.
8. Recommended fixes.

Prioritize issues.

Do not make unrelated changes.

Wait for approval before performing
large architectural modifications.
