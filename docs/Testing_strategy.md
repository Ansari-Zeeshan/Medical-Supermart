# Testing Strategy

## Testing Layers

### Unit Tests

Test:

- Business logic.
- Pricing.
- Discounts.
- Tax.
- Batch allocation.
- FEFO.
- Stock calculations.
- Return calculations.
- Permissions.

### Integration Tests

Test:

- API routes.
- Authentication.
- Authorization.
- Database operations.
- Sales.
- Inventory.
- Purchasing.
- Returns.
- Customers.

### End-to-End Tests

Test:

- Login.
- Product creation.
- Purchase receiving.
- POS checkout.
- Invoice generation.
- Returns.
- Customer purchase history.
- Dark mode.

## Critical Test Scenarios

### Sale

- Successful sale.
- Insufficient stock.
- Expired batch.
- Blocked batch.
- Invalid discount.
- Invalid payment.
- Duplicate request.
- Concurrent sales.

### Purchase Receiving

- Full receipt.
- Partial receipt.
- Invalid quantity.
- Invalid batch.
- Invalid expiry.
- Duplicate receipt.

### Returns

- Valid return.
- Invalid return.
- Duplicate return.
- Exceeding eligible quantity.
- Refund validation.
- Stock disposition.

### Authentication

- Valid login.
- Invalid login.
- Rate limiting.
- Session expiration.
- Logout.

### Authorization

- Unauthorized role.
- Unauthorized customer access.
- IDOR.
- Privilege escalation.

## Test Commands

Maintain documented commands for:

- Unit tests.
- Integration tests.
- E2E tests.
- Lint.
- Type checking.
- Build.

## CI

CI must run:

- Lint.
- Type checking.
- Unit tests.
- Integration tests where configured.
- Build.

Critical transaction tests are release blockers.
