import { Router } from 'express';
import { db } from '../data/store.js';
import { PurchaseOrder } from '../types/index.js';

const router = Router();

router.get('/', (req, res) => {
  const { status, supplier } = req.query;
  let pos = db.getPurchaseOrders();

  if (status && typeof status === 'string' && status !== 'All') {
    pos = pos.filter(p => p.status.toLowerCase() === status.toLowerCase());
  }

  if (supplier && typeof supplier === 'string' && supplier !== 'All') {
    pos = pos.filter(p => p.supplierId === supplier || p.supplierName.toLowerCase() === supplier.toLowerCase());
  }

  res.json(pos);
});

router.get('/:id', (req, res) => {
  const po = db.getPurchaseOrders().find(p => p.id === req.params.id);
  if (!po) return res.status(404).json({ message: 'Purchase Order not found.' });
  res.json(po);
});

router.post('/', (req, res) => {
  const { supplierId, items, orderDate, expectedDeliveryDate, notes } = req.body;
  if (!supplierId || !items || !items.length) {
    return res.status(400).json({ message: 'Supplier ID and items are required.' });
  }

  const supplier = db.getSuppliers().find(s => s.id === supplierId);
  const supplierName = supplier ? supplier.name : 'Authorized Distributor';

  let subtotal = 0;
  let totalTax = 0;
  let totalDiscount = 0;

  const processedItems = items.map((it: any) => {
    const qty = Number(it.quantity) || 1;
    const price = Number(it.unitPrice) || 0;
    const taxRate = Number(it.taxPercent) || 12;
    const discRate = Number(it.discountPercent) || 0;

    const gross = qty * price;
    const disc = (gross * discRate) / 100;
    const tax = ((gross - disc) * taxRate) / 100;
    const lineTotal = gross - disc + tax;

    subtotal += gross;
    totalDiscount += disc;
    totalTax += tax;

    return {
      productId: it.productId,
      productName: it.productName,
      sku: it.sku,
      quantity: qty,
      unitPrice: price,
      taxPercent: taxRate,
      discountPercent: discRate,
      total: Number(lineTotal.toFixed(2)),
      receivedQuantity: 0
    };
  });

  const grandTotal = subtotal - totalDiscount + totalTax;
  const orderNumber = `PO-2026-${String(db.getPurchaseOrders().length + 92).padStart(3, '0')}`;

  const newPO: PurchaseOrder = {
    id: `po-${Date.now()}`,
    orderNumber,
    supplierId,
    supplierName,
    items: processedItems,
    subtotal: Number(subtotal.toFixed(2)),
    taxAmount: Number(totalTax.toFixed(2)),
    discountAmount: Number(totalDiscount.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
    orderDate: orderDate || new Date().toISOString().split('T')[0],
    expectedDeliveryDate: expectedDeliveryDate || new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Pending',
    notes: notes || ''
  };

  const created = db.addPurchaseOrder(newPO);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const updated = db.updatePurchaseOrder(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Purchase Order not found' });
  res.json(updated);
});

// Receive Stock workflow
router.post('/:id/receive', (req, res) => {
  const { items } = req.body;
  if (!items || !Array.isArray(items)) {
    return res.status(400).json({ message: 'Received items data is required.' });
  }

  const updatedPO = db.receivePurchaseOrder(req.params.id, { items });
  if (!updatedPO) return res.status(404).json({ message: 'Purchase order not found.' });

  // Add notification
  db.addNotification({
    id: `notif-${Date.now()}`,
    title: 'Stock Received & Updated',
    message: `Purchase Order ${updatedPO.orderNumber} successfully received. Products stock and batches updated.`,
    type: 'po_status',
    severity: 'success',
    read: false,
    link: `/purchase-orders`,
    createdAt: new Date().toISOString()
  });

  res.json({
    message: 'Stock received and inventory successfully incremented with batch tracking.',
    po: updatedPO
  });
});

export default router;
