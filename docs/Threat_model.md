# Threat Model

## Assets

- Customer data.
- Customer purchase history.
- Staff accounts.
- Product catalog.
- Inventory.
- Batch records.
- Sales.
- Payments.
- Invoices.
- Refunds.
- Supplier records.
- Subscription records.
- Audit logs.
- Authentication credentials.

## Threat Actors

- Unauthorized external users.
- Malicious customers.
- Malicious employees.
- Compromised accounts.
- Automated bots.
- Opportunistic attackers.

## Trust Boundaries

1. Customer browser.
2. Admin browser.
3. Frontend application.
4. Backend API.
5. Database.
6. File storage.
7. External payment provider.
8. External notification provider.

## Threats

### Unauthorized Customer Data Access

Threat:

A customer accesses another customer's purchase history.

Mitigation:

- Customer-scoped authorization.
- Server-side ownership validation.
- IDOR testing.
- Audit logging.

### Unauthorized Admin Access

Threat:

A user accesses administrative modules.

Mitigation:

- RBAC.
- Server-side authorization.
- Secure authentication.
- Session controls.

### Inventory Manipulation

Threat:

A user modifies stock without permission.

Mitigation:

- Permission checks.
- Inventory ledger.
- Audit trail.
- Adjustment reasons.

### Duplicate Sales

Threat:

A sale request is processed more than once.

Mitigation:

- Idempotency keys.
- Transaction boundaries.
- Duplicate request detection.

### Race Conditions

Threat:

Two cashiers sell the same remaining stock.

Mitigation:

- Atomic conditional stock updates.
- Transaction support.
- Concurrency testing.

### Expired Stock Sales

Threat:

Expired batches are sold.

Mitigation:

- Server-side batch eligibility checks.
- Batch allocation.
- Expiry validation.

### Refund Fraud

Threat:

Unauthorized or duplicate refunds.

Mitigation:

- Return validation.
- Refund permissions.
- Original sale verification.
- Audit trail.

### Credential Theft

Threat:

Credentials are stolen.

Mitigation:

- Secure password hashing.
- Rate limiting.
- Session security.
- MFA where appropriate.

### Injection

Threat:

Malicious input affects database or application.

Mitigation:

- Input validation.
- Safe query construction.
- Schema validation.
- Parameterized operations where applicable.

### File Upload Abuse

Threat:

Malicious files are uploaded.

Mitigation:

- File validation.
- Size limits.
- Content validation.
- Restricted storage.
- Malware scanning where feasible.

### Secrets Exposure

Threat:

Credentials are committed.

Mitigation:

- Environment variables.
- Secret management.
- Git ignore.
- Secret scanning.

## Security Testing

Test:

- Unauthorized access.
- IDOR.
- Privilege escalation.
- Duplicate sale requests.
- Duplicate returns.
- Race conditions.
- Expired stock.
- Invalid batch allocation.
- Injection.
- XSS.
- CSRF where applicable.
- Rate limiting.
- File upload abuse.
