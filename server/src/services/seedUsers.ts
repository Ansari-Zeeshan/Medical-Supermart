import bcrypt from 'bcryptjs';
import { db } from '../data/store.js';
import { User as UserModel } from '../models/User.js';
import { Role as RoleModel } from '../models/Role.js';
import { User } from '../types/index.js';
import mongoose from 'mongoose';

export const SYSTEM_ROLE_PERMISSIONS: Record<string, { description: string; permissions: string[] }> = {
  'Store Owner': {
    description: 'Executive oversight, sales, business analytics, suppliers, billing, subscriptions, inventory, and staff.',
    permissions: ['all']
  },
  'Super Admin': {
    description: 'Full unrestricted system access, database administration, staff roles, and audit configuration.',
    permissions: ['all']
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
    permissions: ['manage_pos', 'view_sales', 'create_customer', 'reprint_invoice']
  },
  'Inventory Manager': {
    description: 'Dedicated to warehouse stock intake, purchase orders, vendor deliveries, and stock adjustments.',
    permissions: ['manage_products', 'manage_inventory', 'manage_suppliers', 'manage_purchase_orders', 'receive_stock', 'stock_adjustments', 'view_reports']
  },
  'Viewer': {
    description: 'Read-only financial, inventory, product, and sales audit access without editing or POS billing privileges.',
    permissions: ['view_reports', 'view_products', 'view_inventory', 'view_sales']
  },
  'Customer': {
    description: 'Customer chronic medicine portal, prescription uploads, and refill tracking.',
    permissions: ['customer_portal']
  }
};

export interface DefaultAccountSeed {
  id: string;
  name: string;
  email: string;
  plainPassword: string;
  role: User['role'];
  phone: string;
  licenseNumber?: string;
  branchName?: string;
  emergencyContact?: string;
  bio?: string;
}

export const DEFAULT_ACCOUNTS: DefaultAccountSeed[] = [
  {
    id: 'usr-1',
    name: 'Dr. Enzo Fernandez',
    email: 'owner@mediseba.com',
    plainPassword: 'Owner@Med2026',
    role: 'Store Owner',
    phone: '+91 98200 11111',
    licenseNumber: 'PCI-MH-2018-8841',
    branchName: 'Mediseba Flagship — Mumbai Central',
    emergencyContact: '+91 98200 99999',
    bio: 'Chief Pharmacist & Store Owner with executive authority.'
  },
  {
    id: 'usr-4',
    name: 'Rahul Deshmukh',
    email: 'cashier@mediseba.com',
    plainPassword: 'Cashier@Med2026',
    role: 'Cashier',
    phone: '+91 98200 44444',
    licenseNumber: 'DISP-MH-2023-010',
    branchName: 'Mediseba Flagship — Mumbai Central',
    emergencyContact: '+91 98200 44440',
    bio: 'Senior Billing Specialist handling front-desk POS billing.'
  },
  {
    id: 'usr-5',
    name: 'Manish Pandey',
    email: 'inventory@mediseba.com',
    plainPassword: 'Inventory@Med2026',
    role: 'Inventory Manager',
    phone: '+91 98200 55555',
    licenseNumber: 'INV-MH-2022-811',
    branchName: 'Central Logistics Depot — Bhiwandi',
    emergencyContact: '+91 98200 55550',
    bio: 'Warehouse & Procurement Head handling POs and vendor intake.'
  },
  {
    id: 'usr-7',
    name: 'Ananya Roy',
    email: 'viewer@mediseba.com',
    plainPassword: 'Viewer@Med2026',
    role: 'Viewer',
    phone: '+91 98200 77777',
    licenseNumber: 'AUD-MH-2024-001',
    branchName: 'Statutory Audit Division',
    emergencyContact: '+91 98200 77770',
    bio: 'Internal Audit Observer with read-only inspection access.'
  },
  {
    id: 'usr-3',
    name: 'Sneha Kulkarni (B.Pharm)',
    email: 'pharmacist@mediseba.com',
    plainPassword: 'Pharma@Med2026',
    role: 'Pharmacist',
    phone: '+91 98200 33333',
    licenseNumber: 'PCI-MH-2021-3920',
    branchName: 'Mediseba Flagship — Mumbai Central',
    emergencyContact: '+91 98200 33330',
    bio: 'Dispensing Pharmacist verifying Schedule H prescriptions.'
  }
];

export async function initializeSecurityAndCredentials(): Promise<void> {
  console.log('🔒 Initializing secure hashed credentials and dynamic RBAC roles...');

  // 1. Seed or update in-memory / JSON store with bcrypt hashed passwords
  for (const acc of DEFAULT_ACCOUNTS) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(acc.plainPassword, salt);
    const permissions = SYSTEM_ROLE_PERMISSIONS[acc.role]?.permissions || ['view_reports'];

    const existingUser = db.getUsers().find(
      u => u.email.toLowerCase() === acc.email.toLowerCase() ||
           (acc.role === 'Store Owner' && (u.email === 'drenzo@mediseba.com' || u.id === 'usr-1')) ||
           (acc.role === 'Cashier' && (u.email === 'rahul.pos@mediseba.com' || u.id === 'usr-4')) ||
           (acc.role === 'Inventory Manager' && (u.email === 'manish.inv@mediseba.com' || u.id === 'usr-5')) ||
           (acc.role === 'Pharmacist' && (u.email === 'sneha.pharma@mediseba.com' || u.id === 'usr-3')) ||
           (acc.role === 'Viewer' && (u.email === 'viewer@mediseba.com' || u.id === 'usr-7'))
    );

    if (existingUser) {
      existingUser.email = acc.email;
      existingUser.password = hashedPassword;
      existingUser.role = acc.role;
      existingUser.permissions = permissions;
      existingUser.name = acc.name;
      existingUser.phone = acc.phone;
      existingUser.licenseNumber = acc.licenseNumber;
      existingUser.branchName = acc.branchName;
      existingUser.emergencyContact = acc.emergencyContact;
      existingUser.bio = acc.bio;
    } else {
      db.addUser({
        id: acc.id,
        name: acc.name,
        email: acc.email,
        password: hashedPassword,
        role: acc.role,
        permissions,
        phone: acc.phone,
        status: 'Active',
        licenseNumber: acc.licenseNumber,
        branchName: acc.branchName,
        emergencyContact: acc.emergencyContact,
        bio: acc.bio,
        createdAt: '2025-01-15',
        twoFactorEnabled: false
      });
    }
  }

  // Also support legacy aliases (drenzo@mediseba.com, rahul.pos@mediseba.com, etc.)
  const enzo = db.getUsers().find(u => u.email === 'drenzo@mediseba.com');
  if (enzo) {
    enzo.password = await bcrypt.hash('Owner@Med2026', 10);
    enzo.permissions = ['all'];
  }

  // Persist updated credentials to JSON store
  db.save();

  // 2. If MongoDB is connected, seed / upsert Mongoose models
  if (mongoose.connection.readyState === 1) {
    try {
      console.log('📦 Syncing dynamic roles and users with MongoDB...');

      // Seed Roles
      for (const [roleName, def] of Object.entries(SYSTEM_ROLE_PERMISSIONS)) {
        await RoleModel.findOneAndUpdate(
          { name: roleName },
          { name: roleName, description: def.description, permissions: def.permissions, isSystem: true },
          { upsert: true, new: true }
        );
      }

      // Seed Users
      for (const acc of DEFAULT_ACCOUNTS) {
        const permissions = SYSTEM_ROLE_PERMISSIONS[acc.role]?.permissions || ['view_reports'];
        const existingDoc = await UserModel.findOne({ email: acc.email.toLowerCase() });

        if (!existingDoc) {
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(acc.plainPassword, salt);
          await UserModel.create({
            name: acc.name,
            email: acc.email.toLowerCase(),
            password: hashedPassword,
            role: acc.role,
            permissions,
            phone: acc.phone,
            licenseNumber: acc.licenseNumber,
            branchName: acc.branchName,
            emergencyContact: acc.emergencyContact,
            bio: acc.bio,
            status: 'Active',
            twoFactorEnabled: false
          });
        }
      }
      console.log('✅ MongoDB models and dynamic RBAC synchronized successfully.');
    } catch (mongoErr: any) {
      console.warn('⚠️ MongoDB sync warning:', mongoErr.message);
    }
  } else {
    console.log(' High-performance JSON security store initialized with salted bcrypt hashes.');
  }
}
