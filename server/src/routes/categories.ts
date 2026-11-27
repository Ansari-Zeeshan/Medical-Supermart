import { Router } from 'express';
import { db } from '../data/store.js';
import { Category } from '../types/index.js';

const router = Router();

router.get('/', (req, res) => {
  const categories = db.getCategories();
  const products = db.getProducts();

  // Compute live product count per category
  const enriched = categories.map(cat => ({
    ...cat,
    productCount: products.filter(p => p.category.toLowerCase() === cat.name.toLowerCase()).length
  }));

  res.json(enriched);
});

router.post('/', (req, res) => {
  const { name, description, color, icon } = req.body;
  if (!name) return res.status(400).json({ message: 'Category name is required' });

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const newCat: Category = {
    id: `cat-${Date.now()}`,
    name,
    slug,
    description: description || '',
    color: color || '#7866F5',
    icon: icon || 'Package',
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
