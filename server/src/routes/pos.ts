import { Router } from 'express';
import { db } from '../data/store.js';
import { CartItem } from '../types/index.js';
import { validatePosLineItem, toPaise, fromPaise } from '../services/productDomain.js';

const router = Router();

// Search products specifically optimized for POS cash register
router.get('/search', (req, res) => {
  const { q } = req.query;
  const products = db.getProducts();

  if (!q || typeof q !== 'string') {
    // Return first 30 available, saleable products for instant grid display
    const available = products
      .filter(p => !p.isArchived && p.status !== 'Coming Soon' && p.status !== 'Discontinued' && p.status !== 'Archived' && p.status !== 'Inactive' && p.stock > 0)
      .slice(0, 30);
    return res.json(available);
  }

  const query = q.toLowerCase().trim();
  const matched = products.filter(p => {
    if (p.isArchived || p.status === 'Coming Soon' || p.status === 'Discontinued' || p.status === 'Archived' || p.status === 'Inactive') return false;
    return (
      p.barcode === query ||
      p.sku.toLowerCase() === query ||
      p.name.toLowerCase().includes(query) ||
      (p.genericName && p.genericName.toLowerCase().includes(query)) ||
      p.brand.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      (p.variants || []).some(
        v =>
          v.status !== 'Archived' &&
          ((v.sku && v.sku.toLowerCase() === query) ||
            (v.barcode && v.barcode === query) ||
            v.name.toLowerCase().includes(query))
      )
    );
  });

  res.json(matched);
});

// Calculate cart totals preview
router.post('/calculate', (req, res) => {
  const { items, cartDiscountPercent = 0, additionalCharges = 0 } = req.body;
  if (!items || !Array.isArray(items)) {
    return res.status(400).json({ message: 'Cart items array is required' });
  }

  let subtotal = 0;
  let totalItemDiscounts = 0;
  let totalTax = 0;

  const processedItems = items.map((item: CartItem) => {
    const qty = Number(item.quantity) || 1;
    const unitPrice = Number(item.unitPrice) || 0;
    const mrp = Number(item.mrp) || unitPrice;
    const discountPercent = Number(item.discountPercent) || 0;
    const gstRate = Number(item.gstRate) || 0;

    const lineGross = unitPrice * qty;
    const lineDiscount = (lineGross * discountPercent) / 100;
    const lineNet = lineGross - lineDiscount;
    const lineTax = (lineNet * gstRate) / (100 + gstRate); // Inclusive tax calculation

    subtotal += lineGross;
    totalItemDiscounts += lineDiscount;
    totalTax += lineTax;

    return {
      ...item,
      quantity: qty,
      unitPrice,
      mrp,
      discountPercent,
      discountAmount: Number(lineDiscount.toFixed(2)),
      gstRate,
      taxAmount: Number(lineTax.toFixed(2)),
      total: Number(lineNet.toFixed(2))
    };
  });

  const cartDiscountAmount = ((subtotal - totalItemDiscounts) * Number(cartDiscountPercent)) / 100;
  const grandTotal = Math.max(0, subtotal - totalItemDiscounts - cartDiscountAmount + Number(additionalCharges));

  res.json({
    items: processedItems,
    subtotal: Number(subtotal.toFixed(2)),
    itemDiscounts: Number(totalItemDiscounts.toFixed(2)),
    cartDiscount: Number(cartDiscountAmount.toFixed(2)),
    taxAmount: Number(totalTax.toFixed(2)),
    additionalCharges: Number(Number(additionalCharges).toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2))
  });
});

// Checkout & Finalize Sale
router.post('/checkout', (req, res) => {
  const {
    customerId,
    customerName,
    customerPhone,
    customerEmail,
    items,
    subtotal,
    itemDiscounts,
    cartDiscount,
    taxAmount,
    additionalCharges = 0,
    grandTotal,
    amountReceived,
    changeReturned,
    paymentMethod,
    paymentDetails,
    staffId = 'usr-4',
    staffName = 'Rahul Deshmukh',
    prescriptionVerified = false,
    notes = ''
  } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ message: 'Cannot checkout with an empty cart.' });
  }

  // Stock, Selling Policy, Packaging & Expiry check before processing
  const products = db.getProducts();
  const validatedItems: CartItem[] = [];
  for (const it of items) {
    const prod = products.find(p => p.id === it.productId);
    if (!prod) {
      return res.status(400).json({ message: `Product ${it.productName} not found in inventory.` });
    }
    const check = validatePosLineItem(prod, Number(it.quantity), it.unit, (it as any).variantId);
    if (!check.valid) {
      return res.status(400).json({ message: check.error || `Invalid POS item for ${prod.name}` });
    }
    // Prevent selling expired product
    if (prod.expiryTrackingRequired !== false && prod.expiryDate && new Date(prod.expiryDate) <= new Date()) {
      return res.status(400).json({ message: `Cannot sell expired product: ${prod.name} (Batch: ${prod.batchNumber}).` });
    }
    const lineGrossPaise = toPaise(check.authoritativeUnitPrice) * Number(it.quantity);
    const discPct = Number(it.discountPercent) || 0;
    const lineDiscPaise = Math.round((lineGrossPaise * discPct) / 100);
    const lineNetPaise = lineGrossPaise - lineDiscPaise;
    validatedItems.push({
      ...it,
      unitPrice: check.authoritativeUnitPrice,
      discountAmount: fromPaise(lineDiscPaise),
      total: fromPaise(lineNetPaise),
      baseUnitsToDeduct: check.baseUnitsToDeduct
    } as any);
  }

  // Process and save sale
  const newSale = db.createSale({
    customerId: customerId || 'walk-in',
    customerName: customerName || 'Walk-in Customer',
    customerPhone: customerPhone || '+91 99999 00000',
    customerEmail: customerEmail || '',
    items: validatedItems,
    subtotal: Number(subtotal),
    itemDiscounts: Number(itemDiscounts || 0),
    cartDiscount: Number(cartDiscount || 0),
    taxAmount: Number(taxAmount || 0),
    additionalCharges: Number(additionalCharges || 0),
    grandTotal: Number(grandTotal),
    amountReceived: Number(amountReceived || grandTotal),
    changeReturned: Number(changeReturned || 0),
    paymentMethod: paymentMethod || 'Cash',
    paymentDetails: paymentDetails || {},
    staffId,
    staffName,
    status: 'Completed',
    prescriptionVerified,
    notes
  });

  res.status(201).json({
    success: true,
    message: 'Sale finalized successfully and inventory deducted.',
    sale: newSale
  });
});

export default router;
