import { User } from '../types/index.js';

const BASE_URL = '/api';

let cachedCsrfToken: string | null = null;

export async function getCsrfToken(forceRefresh = false): Promise<string> {
  if (cachedCsrfToken && !forceRefresh) {
    return cachedCsrfToken;
  }
  const res = await fetch(`${BASE_URL}/csrf-token`, {
    credentials: 'include'
  });
  if (!res.ok) {
    throw new Error('Failed to obtain CSRF token');
  }
  const data = await res.json();
  cachedCsrfToken = data.csrfToken;
  return cachedCsrfToken!;
}

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isStateChanging = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const csrfHeaders: Record<string, string> = {};
  if (isStateChanging) {
    csrfHeaders['x-csrf-token'] = await getCsrfToken();
  }

  let res = await fetch(`${BASE_URL}${endpoint}`, {
    credentials: 'include', // Automatically passes and receives httpOnly authentication cookies
    headers: {
      'Content-Type': 'application/json',
      ...csrfHeaders,
      ...options.headers,
    },
    ...options,
  });

  // Retry once with a fresh CSRF token if session/cookie rotated (e.g. after login/logout)
  if (res.status === 403 && isStateChanging) {
    const freshToken = await getCsrfToken(true);
    res = await fetch(`${BASE_URL}${endpoint}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': freshToken,
        ...options.headers,
      },
      ...options,
    });
  }

  if (!res.ok) {
    let errorMsg = 'An error occurred';
    try {
      const err = await res.json();
      errorMsg = err.message || errorMsg;
    } catch {
      errorMsg = res.statusText || errorMsg;
    }
    throw new Error(errorMsg);
  }

  if (
    endpoint === '/auth/login' ||
    endpoint === '/auth/logout' ||
    endpoint === '/auth/switch-role'
  ) {
    cachedCsrfToken = null;
  }

  return res.json();
}

function buildQuery(params: Record<string, any> = {}): string {
  const cleanParams: Record<string, string> = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'undefined' && v !== 'null' && v !== 'all' && v !== 'All') {
      cleanParams[k] = String(v);
    }
  });
  const qs = new URLSearchParams(cleanParams).toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  // Auth & 2FA
  login: (data: any) => fetchApi<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => fetchApi<any>('/auth/logout', { method: 'POST' }),
  switchRole: (role: string) => fetchApi<any>('/auth/switch-role', { method: 'POST', body: JSON.stringify({ role }) }),
  getCurrentUser: () => fetchApi<User>('/auth/me'),
  updateProfile: (data: any) => fetchApi<User>('/auth/me', { method: 'PUT', body: JSON.stringify(data) }),
  changePassword: (data: any) => fetchApi<any>('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),
  resetPassword: (data: { email: string; otp: string; newPassword: string }) => fetchApi<any>('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) }),
  toggle2FA: (enabled: boolean) => fetchApi<any>('/auth/2fa/toggle', { method: 'POST', body: JSON.stringify({ enabled }) }),
  getRoles: () => fetchApi<Record<string, { description: string; permissions: string[] }>>('/auth/roles'),
  setup2FA: (email?: string) => fetchApi<{ success: boolean; secret: string; otpauthUrl: string; qrCode: string; message: string }>('/auth/2fa/setup', { method: 'POST', body: JSON.stringify({ email }) }),
  enable2FA: (data: { email?: string; secret: string; token: string }) => fetchApi<{ success: boolean; twoFactorEnabled: boolean; message: string }>('/auth/2fa/enable', { method: 'POST', body: JSON.stringify(data) }),
  disable2FA: (email?: string) => fetchApi<{ success: boolean; twoFactorEnabled: boolean; message: string }>('/auth/2fa/disable', { method: 'POST', body: JSON.stringify({ email }) }),

  // Dashboard
  getDashboard: () => fetchApi<any>('/dashboard'),

  // Products
  getProducts: (params: Record<string, any> = {}) => {
    return fetchApi<any>(`/products${buildQuery(params)}`);
  },
  getProductById: (id: string) => fetchApi<any>(`/products/${id}`),
  generateSku: (prefix: string = 'MED') => fetchApi<{ sku: string }>(`/products/generate-sku?prefix=${encodeURIComponent(prefix)}`),
  createProduct: (data: any) => fetchApi<any>('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: string, data: any) => fetchApi<any>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  archiveProduct: (id: string, archived: boolean = true) =>
    fetchApi<any>(`/products/${id}/archive`, { method: 'PATCH', body: JSON.stringify({ archived }) }),
  deleteProduct: (id: string) => fetchApi<any>(`/products/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => fetchApi<any[]>('/categories'),
  createCategory: (data: any) => fetchApi<any>('/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: string, data: any) => fetchApi<any>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id: string) => fetchApi<any>(`/categories/${id}`, { method: 'DELETE' }),

  // Inventory
  getInventoryOverview: () => fetchApi<any>('/inventory/overview'),
  getLowStock: () => fetchApi<any[]>('/inventory/low-stock'),
  getOutOfStock: () => fetchApi<any[]>('/inventory/out-of-stock'),
  getExpiry: (range: string = 'all') => fetchApi<any[]>(`/inventory/expiry?range=${range}`),
  getComingSoon: () => fetchApi<any[]>('/inventory/coming-soon'),
  getStockAdjustments: () => fetchApi<any[]>('/inventory/adjustments'),
  createStockAdjustment: (data: any) => fetchApi<any>('/inventory/adjustments', { method: 'POST', body: JSON.stringify(data) }),
  getInventoryMovements: (productId?: string) => fetchApi<any[]>(`/inventory/movements${productId ? `?productId=${productId}` : ''}`),

  // POS
  searchPosProducts: (q: string = '') => fetchApi<any[]>(`/pos/search?q=${encodeURIComponent(q)}`),
  calculateCart: (data: any) => fetchApi<any>('/pos/calculate', { method: 'POST', body: JSON.stringify(data) }),
  checkout: (data: any) => fetchApi<any>('/pos/checkout', { method: 'POST', body: JSON.stringify(data) }),

  // Sales
  getSales: (params: Record<string, any> = {}) => {
    return fetchApi<any>(`/sales${buildQuery(params)}`);
  },
  getSaleById: (id: string) => fetchApi<any>(`/sales/${id}`),

  // Customers
  getCustomers: (params: Record<string, any> = {}) => {
    return fetchApi<any>(`/customers${buildQuery(params)}`);
  },
  getCustomerById: (id: string) => fetchApi<any>(`/customers/${id}`),
  createCustomer: (data: any) => fetchApi<any>('/customers', { method: 'POST', body: JSON.stringify(data) }),
  updateCustomer: (id: string, data: any) => fetchApi<any>(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Subscribers
  getSubscribers: (params: Record<string, any> = {}) => {
    return fetchApi<any>(`/subscribers${buildQuery(params)}`);
  },
  getSubscriptionPlans: () => fetchApi<any[]>('/subscribers/plans'),
  createSubscriber: (data: any) => fetchApi<any>('/subscribers', { method: 'POST', body: JSON.stringify(data) }),
  updateSubscriber: (id: string, data: any) => fetchApi<any>(`/subscribers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Suppliers
  getSuppliers: (search: string = '') => fetchApi<any[]>(`/suppliers?search=${encodeURIComponent(search)}`),
  createSupplier: (data: any) => fetchApi<any>('/suppliers', { method: 'POST', body: JSON.stringify(data) }),
  updateSupplier: (id: string, data: any) => fetchApi<any>(`/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Purchase Orders
  getPurchaseOrders: (params: Record<string, any> = {}) => {
    return fetchApi<any[]>(`/purchase-orders${buildQuery(params)}`);
  },
  getPurchaseOrderById: (id: string) => fetchApi<any>(`/purchase-orders/${id}`),
  createPurchaseOrder: (data: any) => fetchApi<any>('/purchase-orders', { method: 'POST', body: JSON.stringify(data) }),
  updatePurchaseOrder: (id: string, data: any) => fetchApi<any>(`/purchase-orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  receivePurchaseOrder: (id: string, data: any) => fetchApi<any>(`/purchase-orders/${id}/receive`, { method: 'POST', body: JSON.stringify(data) }),

  // Returns
  getReturns: () => fetchApi<any[]>('/returns'),
  createReturn: (data: any) => fetchApi<any>('/returns', { method: 'POST', body: JSON.stringify(data) }),

  // Reports
  getReportsSummary: () => fetchApi<any>('/reports/summary'),

  // Staff & Roles
  getStaff: () => fetchApi<any[]>('/staff'),
  createStaff: (data: any) => fetchApi<any>('/staff', { method: 'POST', body: JSON.stringify(data) }),
  updateStaff: (id: string, data: any) => fetchApi<any>(`/staff/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteStaff: (id: string) => fetchApi<any>(`/staff/${id}`, { method: 'DELETE' }),
  getStaffRoles: () => fetchApi<any>('/staff/roles'),
  getAuditLogs: (params: Record<string, any> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetchApi<any>(`/audit-logs${qs ? `?${qs}` : ''}`);
  },

  // Settings
  getSettings: () => fetchApi<any>('/settings'),
  updateSettings: (data: any) => fetchApi<any>('/settings', { method: 'PUT', body: JSON.stringify(data) }),

  // Notifications
  getNotifications: () => fetchApi<any>('/notifications'),
  markNotificationRead: (id: string) => fetchApi<any>(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => fetchApi<any>('/notifications/mark-all-read', { method: 'PUT' }),
  clearNotifications: () => fetchApi<any>('/notifications/clear', { method: 'DELETE' }),
};
