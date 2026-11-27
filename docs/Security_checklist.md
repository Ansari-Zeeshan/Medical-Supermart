# Security Checklist

## Authentication

- [ ] Secure password hashing.
- [ ] Login rate limiting.
- [ ] Session security.
- [ ] Logout.
- [ ] Session expiration.
- [ ] Account recovery reviewed.
- [ ] MFA evaluated for administrators.

## Authorization

- [ ] RBAC implemented.
- [ ] Backend permission enforcement.
- [ ] Customer ownership validation.
- [ ] IDOR testing.
- [ ] Privilege escalation testing.

## API

- [ ] Request validation.
- [ ] Secure error handling.
- [ ] CORS configuration.
- [ ] Secure headers.
- [ ] Rate limiting.
- [ ] Injection testing.
- [ ] Mass assignment review.

## Data

- [ ] TLS.
- [ ] Secrets protected.
- [ ] Database restricted.
- [ ] Sensitive data minimized.
- [ ] Backups.
- [ ] Restore testing.

## Financial

- [ ] Server-side calculations.
- [ ] Duplicate sale prevention.
- [ ] Idempotency.
- [ ] Payment validation.
- [ ] Refund authorization.
- [ ] Audit trail.

## Inventory

- [ ] Batch validation.
- [ ] Expiry validation.
- [ ] Stock concurrency testing.
- [ ] Adjustment permissions.
- [ ] Ledger reconciliation.

## Files

- [ ] Upload restrictions.
- [ ] File size limits.
- [ ] File type validation.
- [ ] Storage security.
- [ ] Malware scanning where feasible.

## Production

- [ ] Security review.
- [ ] Dependency review.
- [ ] Monitoring.
- [ ] Incident plan.
- [ ] Backup verification.
- [ ] Restore verification.
