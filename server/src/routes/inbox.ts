import express from 'express';
import crypto from 'crypto';
import { db } from '../data/store.js';

const router = express.Router();

// GET /api/inbox - Fetch all customer queries for Admin Dashboard Inbox
router.get('/', (_req, res) => {
  res.json({ queries: db.getInboxQueries() });
});

// POST /api/inbox - Public Contact / Query submission -> renders into Admin Dashboard Inbox
router.post('/', (req, res) => {
  const { name, email, phone, subject, message, attachmentName } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email, and message are required.' });
  }
  const refCode = `MED-MSG-${crypto.randomInt(100000, 999999)}`;
  const created = db.addInboxQuery({
    refCode,
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone || '').trim(),
    subject: String(subject || 'Customer Support Inquiry').trim(),
    message: String(message).trim(),
    attachmentName: attachmentName ? String(attachmentName) : undefined
  });
  res.status(201).json({ success: true, query: created });
});

// PATCH /api/inbox/:id - Update read/starred state or append Admin reply
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const { read, starred, reply } = req.body || {};
  const existing = db.getInboxQueries().find(q => q.id === id);
  if (!existing) {
    return res.status(404).json({ message: 'Query not found.' });
  }

  const patch: any = {};
  if (typeof read === 'boolean') patch.read = read;
  if (typeof starred === 'boolean') patch.starred = starred;
  if (reply && typeof reply === 'object' && reply.text) {
    patch.replies = [
      ...(existing.replies || []),
      {
        sender: reply.sender || 'Admin',
        role: reply.role || 'Store Owner',
        text: String(reply.text),
        time: reply.time || 'Just now'
      }
    ];
    patch.read = true;
  }

  const updated = db.updateInboxQuery(id, patch);
  res.json({ success: true, query: updated });
});

// DELETE /api/inbox/:id - Delete a query
router.delete('/:id', (req, res) => {
  const removed = db.deleteInboxQuery(req.params.id);
  if (!removed) {
    return res.status(404).json({ message: 'Query not found.' });
  }
  res.json({ success: true });
});

export default router;
