export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'Super Admin' | 'Store Owner' | 'Manager' | 'Pharmacist' | 'Cashier' | 'Inventory Manager' | 'Viewer' | 'Customer';
  phone?: string;
  avatar?: string;
  permissions?: string[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
  licenseNumber?: string;
  branchName?: string;
  emergencyContact?: string;
  address?: string;
  bio?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  color?: string;
  productCount: number;
}

export interface Batch {
  id: string;
  productId: string;
  batchNumber: string;
  mfgDate: string;
  expiryDate: string;
  purchaseCost: number;
  sellingPrice: number;
  mrp: number;
  initialQuantity: number;
  currentStock: number;
  supplierId: string;
  status: 'Active' | 'Expiring Soon' | 'Expired' | 'Quarantined';
}

export interface ProductVariant {
  id: string;
  name: string; // e.g. "Pack of 3 (125g each)", "Strip of 15 Tablets", "Size M (64 pcs)"
  flavor?: string; // e.g. "Total 10", "Neem & Lemon", "Cool Fresh", "Pure Amber"
  packSize?: string; // e.g. "75g", "3 x 125g", "15 Tablets", "64 Diapers"
  sellingPrice: number;
  mrp: number;
  discountPercent?: number;
  stock: number;
  sku?: string;
  unitPriceLabel?: string; // e.g. "₹2.13 / tab", "₹41 / 100g"
  isDefault?: boolean;
}

export interface Product {
  id: string;
  name: string;
  genericName?: string;
  brand: string;
  category: string;
  subcategory?: string;
  description: string;
  image: string;
  sku: string;
  barcode: string;
  manufacturer: string;
  supplierId: string;
  purchasePrice: number;
  sellingPrice: number;
  mrp: number;
  discountPercent: number;
  gstRate: number; // 0, 5, 12, 18
  stock: number;
  minStockLevel: number;
  unit: string; // Tablets, Strip, Bottle, Box, Pack, Piece, ml, g
  batchNumber: string;
  mfgDate: string;
  expiryDate: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Coming Soon' | 'Discontinued';
  requiresPrescription: boolean;
  dosage?: string;
  sideEffects?: string;
  storage?: string;
  rating?: number;
  totalSalesCount?: number;
  createdAt: string;
  batches?: Batch[];
  variants?: ProductVariant[];
  flavors?: string[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
  };
  registrationDate: string;
  totalPurchases: number;
  totalSpent: number;
  lastPurchaseDate?: string;
  loyaltyPoints: number;
  loyaltyTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  subscriptionId?: string;
  subscriptionStatus?: 'Active' | 'Inactive' | 'None';
  medicalConditions?: string[];
  allergies?: string[];
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  pricePerMonth: number;
  discountOnMeds: number; // e.g. 15%
  freeDelivery: boolean;
  freeDoctorConsult: boolean;
  priorityDispatch: boolean;
  bonusLoyaltyMultiplier: number;
}

export interface Subscriber {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  planId: string;
  planName: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Expired' | 'Pending' | 'Cancelled';
  monthlySpending: number;
  autoRenew: boolean;
  refillSchedule: {
    productName: string;
    quantity: number;
    frequency: 'Monthly' | 'Bi-weekly';
    nextRefillDate: string;
  }[];
}

export interface CartItem {
  productId: string;
  productName: string;
  brand: string;
  sku: string;
  barcode: string;
  batchNumber: string;
  expiryDate: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  mrp: number;
  discountPercent: number;
  discountAmount: number;
  gstRate: number;
  taxAmount: number;
  total: number;
  requiresPrescription?: boolean;
}

export interface SaleInvoice {
  id: string;
  billNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: CartItem[];
  subtotal: number;
  itemDiscounts: number;
  cartDiscount: number;
  taxAmount: number;
  additionalCharges: number;
  grandTotal: number;
  amountReceived: number;
  changeReturned: number;
  paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Split' | 'Online';
  paymentDetails?: {
    cashAmount?: number;
    upiAmount?: number;
    cardAmount?: number;
    upiRefId?: string;
    cardLast4?: string;
  };
  date: string;
  staffId: string;
  staffName: string;
  status: 'Completed' | 'Refunded' | 'Partially Refunded' | 'Cancelled';
  prescriptionVerified?: boolean;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  contactPerson: string;
  paymentTerms: string; // e.g., Net 30, COD
  status: 'Active' | 'Inactive';
  rating: number;
  totalOrders: number;
  notes?: string;
}

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;
  discountPercent: number;
  total: number;
  receivedQuantity?: number;
  batchNumber?: string;
  expiryDate?: string;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseOrderItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  orderDate: string;
  expectedDeliveryDate: string;
  receivedDate?: string;
  status: 'Draft' | 'Pending' | 'Ordered' | 'Partially Received' | 'Received' | 'Cancelled';
  notes?: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber?: string;
  quantityBefore: number;
  quantityChanged: number; // positive or negative
  quantityAfter: number;
  reason: 'Damaged' | 'Expired' | 'Inventory Audit Correction' | 'Theft / Missing' | 'Received Bonus' | 'Customer Return Non-Restock';
  staffName: string;
  date: string;
  notes?: string;
}

export interface ReturnRecord {
  id: string;
  returnNumber: string;
  originalInvoiceId: string;
  billNumber: string;
  customerId: string;
  customerName: string;
  items: {
    productId: string;
    productName: string;
    batchNumber: string;
    quantity: number;
    unitPrice: number;
    refundAmount: number;
    reason: string;
    condition: 'Restockable' | 'Damaged/Expired (Dispose)';
  }[];
  totalRefund: number;
  refundMethod: 'Cash' | 'Original Payment Method' | 'Store Credit';
  staffName: string;
  date: string;
  status: 'Approved' | 'Processed' | 'Rejected';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'low_stock' | 'out_of_stock' | 'expiring' | 'expired' | 'sale' | 'po_status' | 'subscriber' | 'refund';
  severity: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  dlNumber: string; // Drug License Number
  currency: string;
  currencySymbol: string;
  timeZone: string;
  invoicePrefix: string;
  lowStockThreshold: number;
  expiryAlertDays: number[]; // e.g. [30, 60, 90]
  enableFifo: boolean;
  allowNegativeStock: boolean;
  receiptFooter: string;
  taxEnabled: boolean;
  defaultTaxRate: number;
  loyaltyPointsPer100: number;
  loyaltyPointValueRupees: number;
  // Targets (Revenue, Profit, Loss)
  monthlyRevenueTarget?: number;
  monthlyProfitTarget?: number;
  maxMonthlyLossBudget?: number;
  averageOrderValueTarget?: number;
  freeShippingOver?: number;
  // Security
  twoFactorEnabled?: boolean;
  twoFactorEnforceStaff?: boolean;
  sessionTimeoutMinutes?: number;
  // Notification controls
  notifyBigOrders?: boolean;
  notifyRunningLow?: boolean;
  notifyExpiryWarning?: boolean;
  notifyInvoices?: boolean;
  notifyScheduleH1?: boolean;
  notifyDailyDigest?: boolean;
  notifySecurityAlerts?: boolean;
  // Appearance / POS Sound
  barcodeBeepEnabled?: boolean;
  sidebarIconsOnly?: boolean;
}

export interface InventoryMovement {
  id: string;
  type: 'SALE' | 'PURCHASE_RECEIPT' | 'RETURN_RESTOCK' | 'ADJUSTMENT' | 'INITIAL';
  productId: string;
  productName: string;
  sku: string;
  batchNumber?: string;
  quantityDelta: number;
  quantityBefore: number;
  quantityAfter: number;
  reason: string;
  referenceType?: 'Sale' | 'PurchaseOrder' | 'Return' | 'StockAdjustment';
  referenceId?: string;
  referenceNumber?: string;
  actor: string;
  timestamp: string;
}

export interface AuditLog {
  id: string;
  eventType: 'LOGIN' | 'FAILED_LOGIN' | 'LOGOUT' | 'PERMISSION_CHANGE' | 'PRODUCT_CHANGE' | 'PRICE_CHANGE' | 'STOCK_ADJUSTMENT' | 'SALE' | 'VOID' | 'RETURN' | 'REFUND' | 'PURCHASE_RECEIPT' | 'SETTINGS_CHANGE';
  severity: 'info' | 'warning' | 'critical';
  actorId?: string;
  actorName: string;
  actorRole?: string;
  details: string;
  entityType?: string;
  entityId?: string;
  ipAddress?: string;
  timestamp: string;
}

