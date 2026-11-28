import { Router } from 'express';
import { db } from '../data/store.js';
import { Customer } from '../types/index.js';

const router = Router();

router.get('/', (req, res) => {
  const { search, tier, status, page = '1', limit = '30' } = req.query;
  let customers = db.getCustomers();

  if (search && typeof search === 'string') {
    const q = search.toLowerCase().trim();
    customers = customers.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.address.city.toLowerCase().includes(q)
    );
  }

  if (tier && typeof tier === 'string' && tier !== 'All') {
    customers = customers.filter(c => c.loyaltyTier.toLowerCase() === tier.toLowerCase());
  }

  if (status && typeof status === 'string' && status !== 'All') {
    customers = customers.filter(c => c.subscriptionStatus?.toLowerCase() === status.toLowerCase());
  }

  const total = customers.length;
  const pNum = Number.parseInt(page as string, 10);
  const pLimit = Number.parseInt(limit as string, 10);
  const paginated = customers.slice((pNum - 1) * pLimit, pNum * pLimit);

  res.json({
    customers: paginated,
    total,
    page: pNum,
    totalPages: Math.ceil(total / pLimit)
  });
});

router.get('/:id', (req, res) => {
  const customer = db.getCustomerById(req.params.id);
  if (!customer) return res.status(404).json({ message: 'Customer not found' });

  // Fetch past invoices for this customer
  const allSales = db.getSales();
  const customerInvoices = allSales.filter(s => s.customerId === customer.id);

  // Fetch subscription details if active
  const subscribers = db.getSubscribers();
  const subscriber = subscribers.find(s => s.customerId === customer.id);

  res.json({
    customer,
    invoices: customerInvoices,
    subscription: subscriber || null
  });
});

router.post('/', (req, res) => {
  const { name, phone, email, address, medicalConditions, allergies } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ message: 'Customer name and phone number are required.' });
  }

  const newCust: Customer = {
    id: `cust-${Date.now()}`,
    name,
    phone,
    email: email || '',
    address: address || { street: '', city: 'Mumbai', state: 'Maharashtra', pincode: '400053' },
    registrationDate: new Date().toISOString().split('T')[0],
    totalPurchases: 0,
    totalSpent: 0,
    loyaltyPoints: 100, // Welcome bonus points!
    loyaltyTier: 'Bronze',
    subscriptionStatus: 'None',
    medicalConditions: medicalConditions || [],
    allergies: allergies || []
  };

  const created = db.addCustomer(newCust);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const updated = db.updateCustomer(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Customer not found' });
  res.json(updated);
});

export default router;
