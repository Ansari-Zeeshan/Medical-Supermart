import { Router } from 'express';
import { db } from '../data/store.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(db.getSettings());
});

router.put('/', (req, res) => {
  const updated = db.updateSettings(req.body);
  res.json({
    message: 'Store settings saved successfully.',
    settings: updated
  });
});

export default router;
