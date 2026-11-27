import { Router } from 'express';
import { db } from '../data/store.js';

const router = Router();

router.get('/', (req, res) => {
  const notifs = db.getNotifications();
  const unreadCount = notifs.filter(n => !n.read).length;
  res.json({
    notifications: notifs,
    unreadCount
  });
});

router.put('/:id/read', (req, res) => {
  const success = db.markNotificationAsRead(req.params.id);
  if (!success) return res.status(404).json({ message: 'Notification not found' });
  res.json({ message: 'Marked as read' });
});

router.put('/mark-all-read', (req, res) => {
  db.markAllNotificationsRead();
  res.json({ message: 'All notifications marked as read' });
});

router.delete('/clear', (req, res) => {
  db.clearNotifications();
  res.json({ message: 'All notifications cleared' });
});

export default router;
