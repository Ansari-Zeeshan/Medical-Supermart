import { Router } from 'express';
import { db } from '../data/store.js';

const router = Router();

// Overall inventory statistics
router.get('/overview', (req, res) => {
  const products = db.getProducts();
  const now = new Date();

  const thirtyDaysAhead = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAhead = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  const ninetyDaysAhead = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const totalValue = products.reduce((acc, p) => acc + (p.purchasePrice * p.stock), 0);
  const retailValue = products.reduce((acc, p) => acc + (p.sellingPrice * p.stock), 0);

  const available = products.filter(p => p.stock > 0 && p.status !== 'Coming Soon' && new Date(p.expiryDate) > now);
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.minStockLevel);
  const outOfStock = products.filter(p => p.stock <= 0 && p.status !== 'Coming Soon');
  const expired = products.filter(p => p.expiryDate && new Date(p.expiryDate) <= now);
  const comingSoon = products.filter(p => p.status === 'Coming Soon');

  const expiring30 = products.filter(p => {
    if (!p.expiryDate) return false;
    const exp = new Date(p.expiryDate);
    return exp > now && exp <= thirtyDaysAhead;
  });

  const expiring60 = products.filter(p => {
    if (!p.expiryDate) return false;
    const exp = new Date(p.expiryDate);
    return exp > thirtyDaysAhead && exp <= sixtyDaysAhead;
  });

  const expiring90 = products.filter(p => {
    if (!p.expiryDate) return false;
    const exp = new Date(p.expiryDate);
    return exp > sixtyDaysAhead && exp <= ninetyDaysAhead;
  });

  res.json({
    totalValue,
    retailValue,
    availableCount: available.length,
    lowStockCount: lowStock.length,
    outOfStockCount: outOfStock.length,
    expiredCount: expired.length,
    comingSoonCount: comingSoon.length,
    expiring30Count: expiring30.length,
    expiring60Count: expiring60.length,
    expiring90Count: expiring90.length,
    totalProductsCount: products.length
  });
});

// Low stock endpoint
router.get('/low-stock', (req, res) => {
  const products = db.getProducts();
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.minStockLevel);
  res.json(lowStock);
});

// Out of stock endpoint
router.get('/out-of-stock', (req, res) => {
  const products = db.getProducts();
  const outOfStock = products.filter(p => p.stock <= 0 && p.status !== 'Coming Soon');
  res.json(outOfStock);
});

// Expiry management endpoint with bucket filter
router.get('/expiry', (req, res) => {
  const { range } = req.query; // '30', '60', '90', 'expired', or 'all'
  const products = db.getProducts();
  const now = new Date();

  const thirtyDaysAhead = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAhead = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  const ninetyDaysAhead = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  let results = products.filter(p => p.expiryDate);

  if (range === 'expired') {
    results = results.filter(p => new Date(p.expiryDate) <= now);
  } else if (range === '30') {
    results = results.filter(p => {
      const exp = new Date(p.expiryDate);
      return exp > now && exp <= thirtyDaysAhead;
    });
  } else if (range === '60') {
    results = results.filter(p => {
      const exp = new Date(p.expiryDate);
      return exp > now && exp <= sixtyDaysAhead;
    });
  } else if (range === '90') {
    results = results.filter(p => {
      const exp = new Date(p.expiryDate);
      return exp > now && exp <= ninetyDaysAhead;
    });
  } else {
    // default: all expiring within 90 days + expired
    results = results.filter(p => new Date(p.expiryDate) <= ninetyDaysAhead);
  }

  // Sort earliest expiry first
  results.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

  res.json(results);
});

// Upcoming / Coming soon products
router.get('/coming-soon', (req, res) => {
  const products = db.getProducts();
  const comingSoon = products.filter(p => p.status === 'Coming Soon');
  res.json(comingSoon);
});

// Stock adjustments
router.get('/adjustments', (req, res) => {
  res.json(db.getStockAdjustments());
});

router.post('/adjustments', (req, res) => {
  const { productId, quantityChanged, reason, notes, staffName } = req.body;
  if (!productId || typeof quantityChanged !== 'number' || !reason) {
    return res.status(400).json({ message: 'Product ID, quantity changed, and adjustment reason are required.' });
  }

  const prod = db.getProductById(productId);
  if (!prod) return res.status(404).json({ message: 'Product not found.' });

  const quantityBefore = prod.stock;
  const quantityAfter = Math.max(0, quantityBefore + quantityChanged);

  const adjustment = db.createStockAdjustment({
    productId: prod.id,
    productName: prod.name,
    sku: prod.sku,
    batchNumber: prod.batchNumber,
    quantityBefore,
    quantityChanged,
    quantityAfter,
    reason,
    notes: notes || '',
    staffName: staffName || 'Store Manager'
  });

  res.status(201).json(adjustment);
});

// Immutable inventory movements ledger endpoint
router.get('/movements', (req, res) => {
  const { productId } = req.query;
  const movements = db.getInventoryMovements(productId as string | undefined);
  res.json(movements);
});

export default router;
