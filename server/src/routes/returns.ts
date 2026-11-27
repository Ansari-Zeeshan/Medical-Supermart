import { Router } from 'express';
import { db } from '../data/store.js';

const router = Router();

// GET all returns
router.get('/', (req, res) => {
  res.json(db.getReturns());
});

// Process a new return from an invoice
router.post('/', (req, res) => {
  const { originalInvoiceId, billNumber, customerId, customerName, items, totalRefund, refundMethod, staffName } = req.body;

  if (!billNumber || !items || !items.length) {
    return res.status(400).json({ message: 'Bill number and items to return are required.' });
  }

  const processedReturn = db.processReturn({
    originalInvoiceId: originalInvoiceId || '',
    billNumber,
    customerId: customerId || 'walk-in',
    customerName: customerName || 'Walk-in Customer',
    items,
    totalRefund: Number(totalRefund),
    refundMethod: refundMethod || 'Cash',
    staffName: staffName || 'Pharmacist',
    status: 'Processed'
  });

  // Add notification
  db.addNotification({
    id: `notif-${Date.now()}`,
    title: 'Return & Refund Processed',
    message: `Return ${processedReturn.returnNumber} processed for ₹${processedReturn.totalRefund} against Bill #${billNumber}.`,
    type: 'refund',
    severity: 'info',
    read: false,
    link: '/returns',
    createdAt: new Date().toISOString()
  });

  res.status(201).json(processedReturn);
});

export default router;
