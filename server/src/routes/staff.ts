import { Router } from 'express';
import { db } from '../data/store.js';
import { User } from '../types/index.js';

const router = Router();

// Standard Role Permission Matrix
const defaultRolePermissions: Record<string, { description: string; permissions: string[] }> = {
  'Super Admin': {
    description: 'Full unrestricted system access, database administration, staff roles, and audit configuration.',
    permissions: ['all', 'manage_staff', 'manage_roles', 'manage_settings', 'view_reports', 'manage_pos', 'manage_products', 'manage_inventory', 'manage_suppliers', 'manage_customers', 'manage_returns']
  },
  'Store Owner': {
    description: 'Executive oversight, sales, business analytics, suppliers, billing, subscriptions, inventory, and staff.',
    permissions: ['view_reports', 'manage_staff', 'manage_settings', 'manage_pos', 'manage_products', 'manage_inventory', 'manage_suppliers', 'manage_customers', 'manage_returns', 'export_data']
  },
  'Manager': {
    description: 'Day-to-day store operational supervision, shift audits, stock checks, and performance reporting.',
    permissions: ['view_reports', 'manage_pos', 'manage_products', 'manage_inventory', 'manage_suppliers', 'manage_customers', 'manage_returns']
  },
  'Pharmacist': {
    description: 'Specialized for Schedule H/Rx medicine verification, batch expiry monitoring, and clinical guidance.',
    permissions: ['manage_pos', 'verify_prescription', 'manage_products', 'view_inventory', 'manage_expiry', 'manage_customers']
  },
  'Cashier': {
    description: 'Fast front-desk billing counter, customer registration, POS receipts, and invoice reprints.',
    permissions: ['manage_pos', 'create_customer', 'reprint_invoice', 'view_sales']
  },
  'Inventory Manager': {
    description: 'Dedicated to warehouse stock intake, purchase orders, vendor deliveries, and stock adjustments.',
    permissions: ['manage_products', 'manage_inventory', 'manage_suppliers', 'manage_purchase_orders', 'receive_stock', 'stock_adjustments', 'view_reports']
  }
};

router.get('/roles', (req, res) => {
  res.json(defaultRolePermissions);
});

router.get('/', (req, res) => {
  res.json(db.getUsers());
});

router.post('/', (req, res) => {
  const { name, email, role, phone } = req.body;
  if (!name || !email || !role) {
    return res.status(400).json({ message: 'Name, email, and role are required.' });
  }

  const newUser: User = {
    id: `usr-${Date.now()}`,
    name,
    email,
    role,
    phone: phone || '',
    status: 'Active',
    permissions: defaultRolePermissions[role]?.permissions || ['manage_pos'],
    createdAt: new Date().toISOString().split('T')[0]
  };

  const created = db.addUser(newUser);
  res.status(201).json(created);
});

router.put('/:id', (req, res) => {
  const updated = db.updateUser(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'User not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const success = db.deleteUser(req.params.id);
  if (!success) return res.status(404).json({ message: 'User not found' });
  res.json({ success: true, message: 'User removed successfully' });
});

export default router;
