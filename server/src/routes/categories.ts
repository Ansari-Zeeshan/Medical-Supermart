import { Router } from 'express';
import { db } from '../data/store.js';
import { Category } from '../types/index.js';
import { inferProductType } from '../services/productDomain.js';

const router = Router();

router.get('/', (req, res) => {
  const categories = db.getCategories();
  const products = db.getProducts();

  // Compute live product count & enriched defaults per category
  const enriched = categories.map(cat => {
    const pType = cat.productType || inferProductType(cat.name, categories);
    return {
      ...cat,
      productType: pType,
      requiresBatchTracking: cat.requiresBatchTracking ?? pType === 'medicine',
      requiresExpiryTracking: cat.requiresExpiryTracking ?? pType === 'medicine',
      isActive: cat.isActive ?? true,
      productCount: products.filter(
        p =>
          p.category.toLowerCase() === cat.name.toLowerCase() ||
          (p.subcategory && p.subcategory.toLowerCase() === cat.name.toLowerCase())
      ).length
    };
  });

  res.json(enriched);
});

router.post('/', (req, res) => {
  const {
    name,
    description,
    color,
    icon,
    parentId,
    productType,
    attributeDefinitions,
    requiresBatchTracking,
    requiresExpiryTracking,
    isActive
  } = req.body;
  if (!name || !String(name).trim()) return res.status(400).json({ message: 'Category name is required' });

  const cleanName = String(name).trim();
  const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const resolvedType = productType || inferProductType(cleanName, db.getCategories());

  const newCat: Category = {
    id: `cat-${Date.now()}`,
    name: cleanName,
    slug,
    description: description || '',
    color: color || '#7866F5',
    icon: icon || 'Package',
    parentId: parentId || null,
    productType: resolvedType,
    attributeDefinitions: Array.isArray(attributeDefinitions) ? attributeDefinitions : [],
    requiresBatchTracking: typeof requiresBatchTracking === 'boolean' ? requiresBatchTracking : resolvedType === 'medicine',
    requiresExpiryTracking: typeof requiresExpiryTracking === 'boolean' ? requiresExpiryTracking : resolvedType === 'medicine',
    isActive: isActive ?? true,
    productCount: 0
  };

  const created = db.addCategory(newCat);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const updated = db.updateCategory(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Category not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const success = db.deleteCategory(req.params.id);
  if (!success) return res.status(404).json({ message: 'Category not found' });
  res.json({ message: 'Category deleted' });
});

export default router;
