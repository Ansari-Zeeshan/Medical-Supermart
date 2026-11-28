import { Router } from 'express';
import { db } from '../data/store.js';
import { Product } from '../types/index.js';

const router = Router();

// GET all products with filtering, search, and pagination
router.get('/', (req, res) => {
  const { search, category, brand, status, prescription, sort, page = '1', limit = '50' } = req.query;
  let products = db.getProducts();

  if (search && typeof search === 'string') {
    const q = search.toLowerCase().trim();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.genericName && p.genericName.toLowerCase().includes(q)) ||
      p.brand.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.barcode.toLowerCase().includes(q)
    );
  }

  if (category && typeof category === 'string' && category !== 'All' && category !== 'undefined') {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (brand && typeof brand === 'string' && brand !== 'All' && brand !== 'undefined') {
    products = products.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
  }

  if (status && typeof status === 'string' && status !== 'All' && status !== 'undefined') {
    products = products.filter(p => p.status.toLowerCase() === status.toLowerCase());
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
  const body = req.body;
  if (!body.name || !body.sellingPrice) {
    return res.status(400).json({ message: 'Product name and selling price are required.' });
  }

  const sku = body.sku || `MED-PRD-${Date.now().toString().slice(-4)}`;
  const barcode = body.barcode || `890${Date.now().toString().slice(-10)}`;
  const newProduct: Product = {
    ...body,
    id: `prod-${Date.now()}`,
    sku,
    barcode,
    image: body.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60',
    stock: Number(body.stock || 0),
    minStockLevel: Number(body.minStockLevel || 10),
    purchasePrice: Number(body.purchasePrice || 0),
    sellingPrice: Number(body.sellingPrice || 0),
    mrp: Number(body.mrp || body.sellingPrice || 0),
    gstRate: Number(body.gstRate || 12),
    discountPercent: Number(body.discountPercent || 0),
    status: body.stock > (body.minStockLevel || 10) ? 'In Stock' : body.stock > 0 ? 'Low Stock' : 'Out of Stock',
    totalSalesCount: 0,
    createdAt: new Date().toISOString()
  };

  const created = db.addProduct(newProduct);
  res.status(201).json(created);
});

// UPDATE product
router.put('/:id', (req, res) => {
  const updated = db.updateProduct(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Product not found' });
  res.json(updated);
});

// DELETE product
router.delete('/:id', (req, res) => {
  const success = db.deleteProduct(req.params.id);
  if (!success) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted successfully.' });
});

export default router;
