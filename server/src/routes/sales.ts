import { Router } from 'express';
import { db } from '../data/store.js';

const router = Router();

// GET all sales with date filtering and search
router.get('/', (req, res) => {
  const { dateRange, paymentMethod, status, search, page = '1', limit = '30' } = req.query;
  let sales = db.getSales();
  const now = new Date();

  // Date filters
  if (dateRange === 'today') {
    const todayStr = now.toISOString().split('T')[0];
    sales = sales.filter(s => s.date.startsWith(todayStr));
  } else if (dateRange === 'yesterday') {
    const yest = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const yestStr = yest.toISOString().split('T')[0];
    sales = sales.filter(s => s.date.startsWith(yestStr));
  } else if (dateRange === 'this_week') {
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    sales = sales.filter(s => new Date(s.date) >= weekAgo);
  } else if (dateRange === 'this_month') {
    const monthStr = now.toISOString().substring(0, 7);
    sales = sales.filter(s => s.date.startsWith(monthStr));
  }

  // Payment method filter
  if (paymentMethod && typeof paymentMethod === 'string' && paymentMethod.toLowerCase() !== 'all' && paymentMethod !== 'undefined') {
    sales = sales.filter(s => s.paymentMethod.toLowerCase() === paymentMethod.toLowerCase());
  }

  // Status filter
  if (status && typeof status === 'string' && status.toLowerCase() !== 'all' && status !== 'undefined') {
    sales = sales.filter(s => s.status.toLowerCase() === status.toLowerCase());
  }

  // Search filter
  if (search && typeof search === 'string') {
    const q = search.toLowerCase().trim();
    sales = sales.filter(s =>
      s.billNumber.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q) ||
      s.customerPhone.includes(q) ||
      s.staffName.toLowerCase().includes(q)
    );
  }

  const total = sales.length;
  const pNum = Number.parseInt(page as string, 10);
  const pLimit = Number.parseInt(limit as string, 10);
  const paginated = sales.slice((pNum - 1) * pLimit, pNum * pLimit);

  // Total summary of filtered results
  const totalAmount = sales.reduce((acc, s) => acc + s.grandTotal, 0);

  res.json({
    sales: paginated,
    total,
    totalAmount,
    page: pNum,
    totalPages: Math.ceil(total / pLimit),
  });
});

// GET single invoice
router.get('/:idOrBill', (req, res) => {
  const { idOrBill } = req.params;
  const sale = db.getSaleById(idOrBill) || db.getSaleByBillNumber(idOrBill);
  if (!sale) return res.status(404).json({ message: 'Invoice not found.' });

  const storeSettings = db.getSettings();
  res.json({
    invoice: sale,
    store: storeSettings
  });
});

export default router;
