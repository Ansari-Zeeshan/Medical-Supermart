import { Router } from 'express';
import { db } from '../data/store.js';

const router = Router();

// GET /api/audit-logs or /api/v1/audit-logs
router.get('/', (req, res) => {
  const { eventType, severity } = req.query;
  let logs = db.getAuditLogs();

  if (eventType) {
    logs = logs.filter(l => l.eventType.toLowerCase() === (eventType as string).toLowerCase());
  }

  if (severity) {
    logs = logs.filter(l => l.severity.toLowerCase() === (severity as string).toLowerCase());
  }

  res.json({
    data: logs,
    meta: {
      total: logs.length,
      timestamp: new Date().toISOString()
    }
  });
});

// POST /api/audit-logs
router.post('/', (req, res) => {
  const { eventType, severity, actorName, actorRole, details, entityType, entityId } = req.body;

  if (!eventType || !actorName || !details) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'eventType, actorName, and details are required fields for audit logging.'
      }
    });
  }

  const newLog = db.addAuditLog({
    eventType,
    severity: severity || 'info',
    actorName,
    actorRole: actorRole || 'User',
    details,
    entityType,
    entityId,
    ipAddress: req.ip
  });

  res.status(201).json({
    data: newLog,
    meta: {
      status: 'Recorded'
    }
  });
});

export default router;
