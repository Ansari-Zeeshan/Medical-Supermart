import { Router } from 'express';
import { db } from '../data/store.js';
import { Subscriber } from '../types/index.js';

const router = Router();

router.get('/', (req, res) => {
  const { status, plan } = req.query;
  let subscribers = db.getSubscribers();

  if (status && typeof status === 'string' && status !== 'All') {
    subscribers = subscribers.filter(s => s.status.toLowerCase() === status.toLowerCase());
  }

  if (plan && typeof plan === 'string' && plan !== 'All') {
    subscribers = subscribers.filter(s => s.planName.toLowerCase() === plan.toLowerCase() || s.planId === plan);
  }

  const plans = db.getSubscriptionPlans();
  res.json({
    subscribers,
    plans,
    activeCount: subscribers.filter(s => s.status === 'Active').length,
    monthlyRecurringRevenue: subscribers.filter(s => s.status === 'Active').reduce((acc, s) => acc + s.monthlySpending, 0)
  });
});

router.get('/plans', (req, res) => {
  res.json(db.getSubscriptionPlans());
});

router.post('/', (req, res) => {
  const { customerId, planId, refillSchedule } = req.body;
  if (!customerId || !planId) {
    return res.status(400).json({ message: 'Customer ID and Plan ID are required' });
  }

  const customer = db.getCustomerById(customerId);
  if (!customer) return res.status(404).json({ message: 'Customer not found' });

  const plans = db.getSubscriptionPlans();
  const plan = plans.find(p => p.id === planId);
  if (!plan) return res.status(404).json({ message: 'Plan not found' });

  const now = new Date();
  const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  const newSub: Subscriber = {
    id: `sub-${Date.now()}`,
    customerId: customer.id,
    customerName: customer.name,
    customerPhone: customer.phone,
    customerEmail: customer.email,
    planId: plan.id,
    planName: plan.name,
    startDate: now.toISOString().split('T')[0],
    endDate: nextYear.toISOString().split('T')[0],
    status: 'Active',
    monthlySpending: plan.pricePerMonth + 1500,
    autoRenew: true,
    refillSchedule: refillSchedule || []
  };

  const created = db.addSubscriber(newSub);
  res.status(201).json(created);
});

// Renew or cancel
router.put('/:id', (req, res) => {
  const updated = db.updateSubscriber(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Subscriber not found' });
  res.json(updated);
});

export default router;
