import { Router } from 'express';
import { db } from '../data/store.js';
import { Supplier } from '../types/index.js';

const router = Router();

router.get('/', (req, res) => {
  const { search } = req.query;
  let suppliers = db.getSuppliers();

  if (search && typeof search === 'string') {
    const q = search.toLowerCase().trim();
    suppliers = suppliers.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.company.toLowerCase().includes(q) ||
      s.gstNumber.toLowerCase().includes(q) ||
      s.contactPerson.toLowerCase().includes(q)
    );
  }

  res.json(suppliers);
});

router.post('/', (req, res) => {
  const { name, company, phone, email, address, gstNumber, contactPerson, paymentTerms } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ message: 'Supplier name and phone are required' });
  }

  const newSupplier: Supplier = {
    id: `sup-${Date.now()}`,
    name,
    company: company || name,
    phone,
    email: email || '',
    address: address || '',
    gstNumber: gstNumber || '',
    contactPerson: contactPerson || '',
    paymentTerms: paymentTerms || 'Net 30',
    status: 'Active',
    rating: 4.8,
    totalOrders: 0
  };

  const created = db.addSupplier(newSupplier);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const updated = db.updateSupplier(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Supplier not found' });
  res.json(updated);
});

export default router;
