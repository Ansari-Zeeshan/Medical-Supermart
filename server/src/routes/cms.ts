import express from 'express';
import { db } from '../data/store.js';

const router = express.Router();

// GET /api/cms - Publicly readable so Storefront fetches latest Firebase CDN media URLs & content from server
router.get('/', (_req, res) => {
  res.json({ content: db.getCmsContent() });
});

// PUT /api/cms - Save CMS content (including Firebase Cloud Storage CDN URLs) to server store
router.put('/', (req, res) => {
  const { content } = req.body || {};
  if (!content || typeof content !== 'object') {
    return res.status(400).json({ message: 'Valid CMS content object is required.' });
  }
  const saved = db.saveCmsContent(content);
  res.json({ success: true, content: saved });
});

export default router;
