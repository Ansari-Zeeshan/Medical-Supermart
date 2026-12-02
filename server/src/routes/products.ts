import { Router } from 'express';
import { db } from '../data/store.js';
import { Product } from '../types/index.js';
import {
  generateUniqueSku,
  validateAndPrepareProduct
} from '../services/productDomain.js';

const router = Router();

// Generate a unique SKU with optional prefix
router.get('/generate-sku', (req, res) => {
  const prefix = typeof req.query.prefix === 'string' ? req.query.prefix : 'MED';
  const sku = generateUniqueSku(prefix, db.getProducts());
  res.json({ sku });
});

// GET all products with filtering, search, and pagination
router.get('/', (req, res) => {
  const {
    search,
    category,
    subcategory,
    productType,
    brand,
    status,
    prescription,
    lowStock,
    includeArchived,
    sort,
    page = '1',
    limit = '50'
  } = req.query;
  let products = db.getProducts();

  if (includeArchived !== 'true' && status !== 'Archived') {
    products = products.filter(p => !p.isArchived && p.status !== 'Archived');
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase().trim();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.genericName && p.genericName.toLowerCase().includes(q)) ||
      p.brand.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.barcode.toLowerCase().includes(q) ||
      (p.variants || []).some(
        v =>
          v.name.toLowerCase().includes(q) ||
          (v.sku && v.sku.toLowerCase().includes(q)) ||
          (v.barcode && v.barcode.toLowerCase().includes(q))
      )
    );
  }

  if (category && typeof category === 'string' && category !== 'All' && category !== 'undefined') {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (subcategory && typeof subcategory === 'string' && subcategory !== 'All' && subcategory !== 'undefined') {
    products = products.filter(p => (p.subcategory || '').toLowerCase() === subcategory.toLowerCase());
  }

  if (productType && typeof productType === 'string' && productType !== 'All' && productType !== 'undefined') {
    products = products.filter(p => (p.productType || '').toLowerCase() === productType.toLowerCase());
  }

  if (brand && typeof brand === 'string' && brand !== 'All' && brand !== 'undefined') {
    products = products.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
  }

  if (status && typeof status === 'string' && status !== 'All' && status !== 'undefined') {
    products = products.filter(p => p.status.toLowerCase() === status.toLowerCase());
  }

  if (lowStock === 'true') {
    products = products.filter(p => p.stock > 0 && p.stock <= p.minStockLevel);
  }

  if (prescription && typeof prescription === 'string' && prescription !== 'All' && prescription !== 'undefined') {
    const isPresc = prescription === 'true';
    products = products.filter(p => p.requiresPrescription === isPresc);
  }

  // Sorting
  if (sort === 'price_asc') products.sort((a, b) => a.sellingPrice - b.sellingPrice);
  else if (sort === 'price_desc') products.sort((a, b) => b.sellingPrice - a.sellingPrice);
  else if (sort === 'stock_asc') products.sort((a, b) => a.stock - b.stock);
  else if (sort === 'stock_desc') products.sort((a, b) => b.stock - a.stock);
  else if (sort === 'name_asc') products.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === 'expiry_asc') products.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

  const total = products.length;
  const pNum = Number.parseInt(page as string, 10);
  const pLimit = Number.parseInt(limit as string, 10);
  const paginated = products.slice((pNum - 1) * pLimit, pNum * pLimit);

  res.json({
    products: paginated,
    total,
    page: pNum,
    totalPages: Math.ceil(total / pLimit),
  });
});

// GET single product
router.get('/:id', (req, res) => {
  const product = db.getProductById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// CREATE product
router.post('/', (req, res) => {
  const body = req.body || {};
  const existing = db.getProducts();
  const categories = db.getCategories();

  const check = validateAndPrepareProduct(body, existing, categories);
  if (!check.valid || !check.productData) {
    return res.status(400).json({ message: check.error || 'Invalid product configuration.' });
  }

  const now = new Date().toISOString();
  const prepared = check.productData;
  const actorName = (req as any).user?.name || body.actorName || 'Admin';

  const newProduct: Product = {
    ...(prepared as Product),
    id: `prod-${Date.now()}`,
    brand: prepared.brand || 'Mediseba',
    description: prepared.description || '',
    manufacturer: prepared.manufacturer || prepared.brand || 'Mediseba Formulations',
    supplierId: prepared.supplierId || 'sup-1',
    unit: prepared.unit || prepared.packaging?.packUnit || prepared.packaging?.baseUnit || 'Piece',
    batchNumber: prepared.batchNumber || '',
    mfgDate: prepared.mfgDate || '',
    expiryDate: prepared.expiryDate || '',
    requiresPrescription: Boolean(prepared.requiresPrescription),
    image:
      prepared.image ||
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60',
    priceHistory: [
      {
        changedAt: now,
        changedBy: actorName,
        oldMrp: prepared.mrp || 0,
        newMrp: prepared.mrp || 0,
        oldSellingPrice: prepared.sellingPrice || 0,
        newSellingPrice: prepared.sellingPrice || 0,
        oldPurchasePrice: prepared.purchasePrice || 0,
        newPurchasePrice: prepared.purchasePrice || 0,
        reason: 'Initial product creation'
      }
    ],
    totalSalesCount: 0,
    createdAt: now,
    updatedAt: now
  };

  const created = db.addProduct(newProduct);
  db.addAuditLog({
    eventType: 'PRODUCT_CREATE',
    severity: 'info',
    actorName,
    actorRole: (req as any).user?.role || 'Admin',
    details: `Created product ${created.name} (SKU: ${created.sku}, Type: ${created.productType}, MRP: ₹${created.mrp}, SP: ₹${created.sellingPrice})`,
    entityType: 'Product',
    entityId: created.id
  });

  res.status(201).json(created);
});

// UPDATE product
router.put('/:id', (req, res) => {
  const existingProduct = db.getProductById(req.params.id);
  if (!existingProduct) return res.status(404).json({ message: 'Product not found' });

  const merged = { ...existingProduct, ...req.body };
  const check = validateAndPrepareProduct(merged, db.getProducts(), db.getCategories(), req.params.id);
  if (!check.valid || !check.productData) {
    return res.status(400).json({ message: check.error || 'Invalid product update.' });
  }

  const now = new Date().toISOString();
  const actorName = (req as any).user?.name || req.body?.actorName || 'Admin';
  const nextData = check.productData;
  const priceChanged =
    existingProduct.mrp !== nextData.mrp ||
    existingProduct.sellingPrice !== nextData.sellingPrice ||
    existingProduct.purchasePrice !== nextData.purchasePrice;

  const priceHistory = [...(existingProduct.priceHistory || [])];
  if (priceChanged) {
    priceHistory.unshift({
      changedAt: now,
      changedBy: actorName,
      oldMrp: existingProduct.mrp,
      newMrp: nextData.mrp ?? existingProduct.mrp,
      oldSellingPrice: existingProduct.sellingPrice,
      newSellingPrice: nextData.sellingPrice ?? existingProduct.sellingPrice,
      oldPurchasePrice: existingProduct.purchasePrice,
      newPurchasePrice: nextData.purchasePrice ?? existingProduct.purchasePrice,
      reason: req.body?.priceChangeReason || 'Catalog configuration update'
    });
  }

  const updated = db.updateProduct(req.params.id, {
    ...nextData,
    priceHistory,
    updatedAt: now
  });

  if (!updated) return res.status(404).json({ message: 'Product not found' });

  db.addAuditLog({
    eventType: priceChanged ? 'PRICE_CHANGE' : 'PRODUCT_UPDATE',
    severity: priceChanged ? 'warning' : 'info',
    actorName,
    actorRole: (req as any).user?.role || 'Admin',
    details: priceChanged
      ? `Updated pricing for ${updated.name} (SKU: ${updated.sku}): MRP ₹${existingProduct.mrp}->₹${updated.mrp}, SP ₹${existingProduct.sellingPrice}->₹${updated.sellingPrice}`
      : `Updated product ${updated.name} (SKU: ${updated.sku})`,
    entityType: 'Product',
    entityId: updated.id
  });

  res.json(updated);
});

// ARCHIVE / UNARCHIVE product (preserves historical invoices & movements)
router.patch('/:id/archive', (req, res) => {
  const existingProduct = db.getProductById(req.params.id);
  if (!existingProduct) return res.status(404).json({ message: 'Product not found' });

  const archive = req.body?.archived !== false;
  const updated = db.updateProduct(req.params.id, {
    isArchived: archive,
    saleable: archive ? false : existingProduct.stock > 0,
    status: archive
      ? 'Archived'
      : existingProduct.stock > existingProduct.minStockLevel
        ? 'In Stock'
        : existingProduct.stock > 0
          ? 'Low Stock'
          : 'Out of Stock',
    updatedAt: new Date().toISOString()
  });

  db.addAuditLog({
    eventType: 'PRODUCT_ARCHIVE',
    severity: 'warning',
    actorName: (req as any).user?.name || 'Admin',
    actorRole: (req as any).user?.role || 'Admin',
    details: `${archive ? 'Archived' : 'Restored'} product ${existingProduct.name} (SKU: ${existingProduct.sku})`,
    entityType: 'Product',
    entityId: existingProduct.id
  });

  res.json(updated);
});

// DELETE product
router.delete('/:id', (req, res) => {
  const success = db.deleteProduct(req.params.id);
  if (!success) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted successfully.' });
});

export default router;
