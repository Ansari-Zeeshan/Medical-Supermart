import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types/index.js';
import { api } from '../services/api.js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials?: { email?: string; password?: string; otp?: string; user?: User; role?: User['role'] }) => Promise<{ requires2FA?: boolean; email?: string; message?: string } | void>;
  switchRole: (role: User['role']) => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

const defaultUser: User = {
  id: 'usr-1',
  name: 'Dr. Enzo Fernandez',
  email: 'owner@mediseba.com',
  role: 'Store Owner',
  phone: '+91 98200 11111',
  status: 'Active',
  permissions: ['all'],
  licenseNumber: 'PCI-MH-2018-8841',
  branchName: 'Mediseba Flagship — Mumbai Central',
  emergencyContact: '+91 98200 99999',
  address: 'Flat 402, Sea Green Heights, Worli Sea Face, Mumbai 400018',
  bio: 'Registered Chief Pharmacist & Store Owner with 14+ years of clinical pharmaceutical dispensing experience.',
  twoFactorEnabled: false,
  createdAt: '2025-01-15'
};

export const demoAccounts: User[] = [
  defaultUser,
  {
    id: 'usr-4',
    name: 'Rahul Deshmukh',
    email: 'cashier@mediseba.com',
    role: 'Cashier',
    phone: '+91 98200 44444',
    status: 'Active',
    permissions: ['manage_pos', 'view_sales', 'create_customer', 'reprint_invoice'],
    licenseNumber: 'DISP-MH-2023-010',
    branchName: 'Mediseba Flagship — Mumbai Central',
    emergencyContact: '+91 98200 44440',
    address: 'Room 5, Shanti Sadan, Dadar West, Mumbai 400028',
    bio: 'Senior Billing Specialist handling POS checkout counter, thermal invoice generation, and customer registrations.',
    twoFactorEnabled: false,
    createdAt: '2025-02-10'
  },
  {
    id: 'usr-5',
    name: 'Manish Pandey',
    email: 'inventory@mediseba.com',
    role: 'Inventory Manager',
    phone: '+91 98200 55555',
    status: 'Active',
    permissions: ['manage_products', 'manage_inventory', 'manage_suppliers', 'manage_purchase_orders', 'receive_stock', 'stock_adjustments', 'view_reports'],
    licenseNumber: 'INV-MH-2022-811',
    branchName: 'Central Logistics Depot — Bhiwandi',
    emergencyContact: '+91 98200 55550',
    address: 'C-304, Warehouse Road, Bhiwandi, Maharashtra',
    bio: 'Logistics and Warehouse Procurement Manager overseeing stock intakes and vendor POs.',
    twoFactorEnabled: false,
    createdAt: '2025-02-15'
  },
  {
    id: 'usr-7',
    name: 'Ananya Roy',
    email: 'viewer@mediseba.com',
    role: 'Viewer',
    phone: '+91 98200 77777',
    status: 'Active',
    permissions: ['view_reports', 'view_products', 'view_inventory', 'view_sales'],
    licenseNumber: 'AUD-MH-2024-001',
    branchName: 'Statutory Audit Division',
    emergencyContact: '+91 98200 77770',
    address: 'Nariman Point Financial Tower, Mumbai 400021',
    bio: 'Statutory Audit Observer with read-only inspection access.',
    twoFactorEnabled: false,
    createdAt: '2025-01-15'
  },
  {
    id: 'usr-3',
    name: 'Sneha Kulkarni (B.Pharm)',
    email: 'pharmacist@mediseba.com',
    role: 'Pharmacist',
    phone: '+91 98200 33333',
    status: 'Active',
    permissions: ['manage_pos', 'verify_prescription', 'manage_products', 'view_inventory', 'manage_expiry', 'manage_customers'],
    licenseNumber: 'PCI-MH-2021-3920',
    branchName: 'Mediseba Flagship — Mumbai Central',
    emergencyContact: '+91 98200 33330',
    address: 'B-12, Green Acres, Andheri East, Mumbai 400069',
    bio: 'Lead Dispensing Pharmacist specializing in Schedule H antibiotic verification and patient counsel.',
    twoFactorEnabled: false,
    createdAt: '2025-02-01'
  },
  {
    id: 'usr-cust-1',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@gmail.com',
    role: 'Customer',
    phone: '+91 98201 11223',
    status: 'Active',
    permissions: ['customer_portal'],
    branchName: 'Home Delivery — South Mumbai',
    emergencyContact: '+91 98201 11220',
    address: 'B-701, Marina Heights, Prabhadevi, Mumbai 400025',
    bio: 'Chronic prescription subscriber for Metformin 500mg and Telmisartan 40mg auto-refills.',
    twoFactorEnabled: false,
    createdAt: '2025-01-20'
  }
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const INACTIVITY_LIMIT_MS = 60 * 60 * 1000; // 1 hour
const ADMIN_ACTIVITY_KEY = 'mediseba_admin_last_activity';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('mediseba_user');
    if (!saved || saved === 'null') return null;
    try {
      const lastActivity = Number(localStorage.getItem(ADMIN_ACTIVITY_KEY) || 0);
      if (lastActivity && Date.now() - lastActivity > INACTIVITY_LIMIT_MS) {
        localStorage.setItem('mediseba_user', 'null');
        localStorage.removeItem(ADMIN_ACTIVITY_KEY);
        return null;
      }
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('mediseba_user', JSON.stringify(user));
      localStorage.setItem(ADMIN_ACTIVITY_KEY, String(Date.now()));
    } else {
      localStorage.setItem('mediseba_user', 'null');
      localStorage.removeItem(ADMIN_ACTIVITY_KEY);
    }
  }, [user]);

  // Auto-logout Admin/Staff after 1 hour of inactivity
  useEffect(() => {
    if (!user) return;
    const touchActivity = () => {
      try {
        localStorage.setItem(ADMIN_ACTIVITY_KEY, String(Date.now()));
      } catch {}
    };
    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];
    events.forEach(ev => window.addEventListener(ev, touchActivity, { passive: true }));

    const interval = window.setInterval(() => {
      const last = Number(localStorage.getItem(ADMIN_ACTIVITY_KEY) || 0);
      if (last && Date.now() - last > INACTIVITY_LIMIT_MS) {
        api.logout().catch(() => {});
        setUser(null);
      }
    }, 30000);

    return () => {
      events.forEach(ev => window.removeEventListener(ev, touchActivity));
      window.clearInterval(interval);
    };
  }, [user]);

  const login = async (credentials?: { email?: string; password?: string; otp?: string; user?: User; role?: User['role'] }) => {
    setLoading(true);
    try {
      if (credentials?.user) {
        setUser(credentials.user);
        return;
      }

      // Call backend auth API
      if (credentials?.email) {
        try {
          const res = await api.login({
            email: credentials.email,
            password: credentials.password,
            otp: credentials.otp,
            role: credentials.role
          });

          // Check if 2FA is required by backend
          if (res?.requires2FA) {
            return {
              requires2FA: true,
              email: res.email,
              message: res.message
            };
          }

          if (res?.user) {
            setUser(res.user);
            return;
          }
        } catch (apiErr: any) {
          // If server returned specific message, propagate
          if (apiErr.message?.includes('2FA') || apiErr.message?.includes('credentials') || apiErr.message?.includes('password')) {
            throw apiErr;
          }
          console.warn('API login fallback to local verified store:', apiErr.message);
        }

        // Local fallback if offline
        const cleanEmail = credentials.email.toLowerCase();
        const found = demoAccounts.find(
          a => a.email.toLowerCase() === cleanEmail ||
               (cleanEmail.startsWith('owner') && a.role === 'Store Owner') ||
               (cleanEmail.startsWith('cashier') && a.role === 'Cashier') ||
               (cleanEmail.startsWith('inventory') && a.role === 'Inventory Manager') ||
               (cleanEmail.startsWith('viewer') && a.role === 'Viewer') ||
               (cleanEmail.startsWith('pharmacist') && a.role === 'Pharmacist')
        );

        if (found) {
          setUser(found);
          return;
        }

        setUser({
          id: `usr-${Date.now()}`,
          name: credentials.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          email: credentials.email,
          role: 'Viewer',
          status: 'Active',
          permissions: ['view_reports', 'view_products', 'view_inventory', 'view_sales'],
          licenseNumber: 'GEN-2026-001',
          branchName: 'Mediseba Flagship — Mumbai Central',
          createdAt: new Date().toISOString().split('T')[0]
        });
        return;
      }

      if (credentials?.role) {
        const found = demoAccounts.find(a => a.role === credentials.role) || { ...defaultUser, role: credentials.role };
        setUser(found);
        return;
      }

      setUser(defaultUser);
    } finally {
      setLoading(false);
    }
  };

  const switchRole = async (role: User['role']) => {
    setLoading(true);
    try {
      const res: any = await api.switchRole(role);
      if (res && res.user) {
        setUser(res.user);
      }
    } catch (err) {
      console.warn('Switch role api fallback to mock:', err);
      const found = demoAccounts.find(a => a.role === role) || { ...defaultUser, role };
      setUser(found);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    api.logout().catch(err => console.warn('Logout error clearing httpOnly cookie:', err));
    setUser(null);
  };

  const updateUser = (userData: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...userData } : null);
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    if (user.role === 'Store Owner' || user.role === 'Super Admin') return true;
    if (user.permissions?.includes('all') || user.permissions?.includes('*')) return true;
    return !!user.permissions?.includes(permission);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, switchRole, updateUser, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
