# Operations

## Environments

Maintain separate environments:

- Development.
- Staging.
- Production.

## Environment Variables

Never commit secrets.

Use:

- Local environment variables.
- Secure production environment configuration.
- Secret management where available.

## Deployment

Production must use:

- HTTPS.
- Secure database access.
- Restricted database network access.
- Secure environment variables.
- Logging.
- Monitoring.

## Backups

Implement:

- Scheduled backups.
- Backup retention.
- Restore testing.
- Documented recovery process.

Backups are not considered reliable
until restore testing is performed.

## Monitoring

Monitor:

- API errors.
- Database availability.
- Application performance.
- Authentication failures.
- Critical transaction failures.
- Disk/storage.
- Backup status.

## Incident Management

Document:

- Incident reporting.
- Account compromise response.
- Database recovery.
- Backup restoration.
- Security incident response.

## Production Readiness

Before production:

- Security review.
- Performance testing.
- E2E testing.
- Backup testing.
- Restore testing.
- Access review.
- Configuration review.
