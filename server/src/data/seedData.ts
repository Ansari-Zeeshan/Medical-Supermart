import { Category, Product, Customer, Supplier, SubscriptionPlan, Subscriber, SaleInvoice, User, StoreSettings, NotificationItem } from '../types/index.js';

export const initialCategories: Category[] = [
  { id: 'cat-1', name: 'Prescription Medicines', slug: 'prescription-medicines', description: 'Schedule H & Rx medications requiring valid doctor prescription', icon: 'Pill', color: '#7866F5', productCount: 18 },
  { id: 'cat-2', name: 'OTC Medicines', slug: 'otc-medicines', description: 'Over-the-counter pain relievers, cold remedies, digestive aids', icon: 'HeartPulse', color: '#3B82F6', productCount: 16 },
  { id: 'cat-3', name: 'Vitamins & Supplements', slug: 'vitamins-supplements', description: 'Multivitamins, calcium, fish oil, and immunity boosters', icon: 'Sparkles', color: '#10B981', productCount: 12 },
  { id: 'cat-4', name: 'Medical Devices', slug: 'medical-devices', description: 'Digital BP monitors, glucometers, nebulizers, thermometers', icon: 'Activity', color: '#F59E0B', productCount: 10 },
  { id: 'cat-5', name: 'First Aid', slug: 'first-aid', description: 'Antiseptics, bandages, medical tape, sterile gauze, burn creams', icon: 'ShieldAlert', color: '#EF4444', productCount: 10 },
  { id: 'cat-6', name: 'Personal Care', slug: 'personal-care', description: 'Dermatological cleansers, lotions, soaps, and oral care', icon: 'Smile', color: '#8B5CF6', productCount: 8 },
  { id: 'cat-7', name: 'Baby Care', slug: 'baby-care', description: 'Baby diapers, wipes, gentle wash, gripe water, baby formulas', icon: 'Baby', color: '#EC4899', productCount: 8 },
  { id: 'cat-8', name: 'Hygiene & Sanitation', slug: 'hygiene-sanitation', description: 'Sanitary pads, hand sanitizers, disinfectants, examination gloves', icon: 'Droplets', color: '#06B6D4', productCount: 8 },
  { id: 'cat-9', name: 'Healthcare Equipment', slug: 'healthcare-equipment', description: 'Orthopedic supports, cervical collars, wheelchairs, walkers', icon: 'Cross', color: '#6366F1', productCount: 7 },
  { id: 'cat-10', name: 'Daily Essentials', slug: 'daily-essentials', description: 'Herbal balms, vaporubs, glucose powders, digestion sachets', icon: 'Coffee', color: '#14B8A6', productCount: 7 },
  { id: 'cat-11', name: 'Nutrition', slug: 'nutrition', description: 'Ensure, Protinex, Horlicks, diabetic nutritional supplements', icon: 'Apple', color: '#84CC16', productCount: 6 },
  { id: 'cat-12', name: 'Skin Care', slug: 'skin-care', description: 'Medicinal moisturizers, acne gels, medicated sunscreens', icon: 'Sun', color: '#F97316', productCount: 6 },
];

export const initialSuppliers: Supplier[] = [
  { id: 'sup-1', name: 'Cipla Distribution Hub', company: 'Cipla Healthcare Ltd', phone: '+91 98201 12345', email: 'orders.mumbai@cipla.com', address: 'Plot 45, MIDC Industrial Area, Andheri East, Mumbai, Maharashtra 400093', gstNumber: '27AAACC1206M1ZG', contactPerson: 'Rajesh Sharma', paymentTerms: 'Net 30', status: 'Active', rating: 4.9, totalOrders: 142 },
  { id: 'sup-2', name: 'Sun Pharma Logistics', company: 'Sun Pharmaceutical Industries', phone: '+91 98112 54321', email: 'supply@sunpharma.com', address: 'Sun House, CTS No. 201 B/1, Goregaon East, Mumbai, Maharashtra 400063', gstNumber: '27AAACS1811H1Z2', contactPerson: 'Vikram Mehta', paymentTerms: 'Net 45', status: 'Active', rating: 4.8, totalOrders: 198 },
  { id: 'sup-3', name: 'Abbott Healthcare Supply', company: 'Abbott India Limited', phone: '+91 98450 88990', email: 'distributors@abbott.in', address: 'Floor 16, Godrej BKC, Bandra Kurla Complex, Mumbai, Maharashtra 400051', gstNumber: '27AAAAC1704H1ZN', contactPerson: 'Pooja Nair', paymentTerms: 'Net 30', status: 'Active', rating: 4.7, totalOrders: 89 },
  { id: 'sup-4', name: 'Mankind Pharma Depot', company: 'Mankind Pharma Ltd', phone: '+91 98711 23456', email: 'dispatch@mankindpharma.com', address: '208, Okhla Industrial Estate Phase III, New Delhi 110020', gstNumber: '07AAACM3987K1ZR', contactPerson: 'Amitabh Sen', paymentTerms: 'Net 30', status: 'Active', rating: 4.6, totalOrders: 115 },
  { id: 'sup-5', name: 'Dr. Reddy’s Distribution', company: 'Dr. Reddy’s Laboratories Ltd', phone: '+91 98490 34567', email: 'indiaorders@drreddys.com', address: '8-2-337, Road No. 3, Banjara Hills, Hyderabad, Telangana 500034', gstNumber: '36AAACD4999Q1ZY', contactPerson: 'K. Srinivasan', paymentTerms: 'Net 30', status: 'Active', rating: 4.9, totalOrders: 164 },
  { id: 'sup-6', name: 'Omron Medical Distributors', company: 'Omron Healthcare India', phone: '+91 99100 98765', email: 'sales@omronhealthcare.in', address: '6th Floor, B-Wing, DLF Cyber City, Gurugram, Haryana 122002', gstNumber: '06AAAC05629F1ZT', contactPerson: 'Deepak Verma', paymentTerms: 'Immediate / COD', status: 'Active', rating: 4.8, totalOrders: 54 },
  { id: 'sup-7', name: 'Himalaya Wellness Logistics', company: 'The Himalaya Drug Company', phone: '+91 98800 11223', email: 'trade@himalayawellness.com', address: 'Makali, Bengaluru, Karnataka 562162', gstNumber: '29AAACH0568P1ZE', contactPerson: 'Anand Rao', paymentTerms: 'Net 15', status: 'Active', rating: 4.7, totalOrders: 78 },
  { id: 'sup-8', name: 'Torrent Pharma Supply Depot', company: 'Torrent Pharmaceuticals Ltd', phone: '+91 98250 44556', email: 'central.billing@torrentpharma.com', address: 'Torrent House, Off Ashram Road, Ahmedabad, Gujarat 380009', gstNumber: '24AAACT0665J1ZQ', contactPerson: 'Bhavin Patel', paymentTerms: 'Net 30', status: 'Active', rating: 4.6, totalOrders: 62 },
];

export const initialStoreSettings: StoreSettings = {
  storeName: 'Apollo Mediseba Supermart & Pharmacy',
  tagline: 'Trusted Medical Care & Daily Health Essentials',
  logo: '/logo.png',
  address: 'Shop 12-15, Orchid Galleria, Link Road, Andheri West, Mumbai, Maharashtra 400053',
  phone: '+91 22 2845 9900',
  email: 'support@apollomediseba.com',
  gstNumber: '27AABCM9876K1ZS',
  dlNumber: 'MH-MZ2-284910 / MH-MZ2-284911',
  currency: 'INR',
  currencySymbol: '₹',
  timeZone: 'Asia/Kolkata',
  invoicePrefix: 'MED-2026-',
  lowStockThreshold: 15,
  expiryAlertDays: [30, 60, 90],
  enableFifo: true,
  allowNegativeStock: false,
  receiptFooter: 'Thank you for choosing Apollo Mediseba Supermart. Wishing you good health!\nMedicines once sold cannot be returned without original cash memo.',
  taxEnabled: true,
  defaultTaxRate: 12,
  loyaltyPointsPer100: 5,
  loyaltyPointValueRupees: 1,
  // Business Targets
  monthlyRevenueTarget: 5000000,
  monthlyProfitTarget: 22,
  maxMonthlyLossBudget: 25000,
  averageOrderValueTarget: 1200,
  freeShippingOver: 500,
  // Security
  twoFactorEnabled: false,
  twoFactorEnforceStaff: false,
  sessionTimeoutMinutes: 60,
  // Notifications
  notifyBigOrders: true,
  notifyRunningLow: true,
  notifyExpiryWarning: true,
  notifyInvoices: true,
  notifyScheduleH1: true,
  notifyDailyDigest: true,
  notifySecurityAlerts: true,
  // Appearance
  barcodeBeepEnabled: true,
  sidebarIconsOnly: false,
};

export const initialSubscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'plan-basic',
    name: 'Care Essential Plan',
    description: 'Perfect for seniors and individuals on chronic daily medicines',
    pricePerMonth: 199,
    discountOnMeds: 12,
    freeDelivery: true,
    freeDoctorConsult: false,
    priorityDispatch: true,
    bonusLoyaltyMultiplier: 1.5,
  },
  {
    id: 'plan-family',
    name: 'Family Health Shield Plus',
    description: 'Comprehensive health & pharmacy cover for up to 5 family members',
    pricePerMonth: 499,
    discountOnMeds: 18,
    freeDelivery: true,
    freeDoctorConsult: true,
    priorityDispatch: true,
    bonusLoyaltyMultiplier: 2.0,
  },
  {
    id: 'plan-wellness',
    name: 'Wellness & Diabetes Care',
    description: 'Tailored for diabetic & hypertensive patients with free monthly lab strip discounts',
    pricePerMonth: 349,
    discountOnMeds: 15,
    freeDelivery: true,
    freeDoctorConsult: true,
    priorityDispatch: true,
    bonusLoyaltyMultiplier: 1.8,
  },
];

export const initialUsers: User[] = [
  { id: 'usr-1', name: 'Dr. Enzo Fernandez', email: 'drenzo@mediseba.com', role: 'Store Owner', phone: '+91 98200 11111', status: 'Active', createdAt: '2025-01-15' },
  { id: 'usr-2', name: 'Aakash Verma', email: 'aakash@mediseba.com', role: 'Super Admin', phone: '+91 98200 22222', status: 'Active', createdAt: '2025-01-15' },
  { id: 'usr-3', name: 'Sneha Kulkarni (B.Pharm)', email: 'sneha.pharma@mediseba.com', role: 'Pharmacist', phone: '+91 98200 33333', status: 'Active', createdAt: '2025-02-01' },
  { id: 'usr-4', name: 'Rahul Deshmukh', email: 'rahul.pos@mediseba.com', role: 'Cashier', phone: '+91 98200 44444', status: 'Active', createdAt: '2025-02-10' },
  { id: 'usr-5', name: 'Manish Pandey', email: 'manish.inv@mediseba.com', role: 'Inventory Manager', phone: '+91 98200 55555', status: 'Active', createdAt: '2025-02-15' },
  { id: 'usr-6', name: 'Priya Sharma', email: 'priya.mgr@mediseba.com', role: 'Manager', phone: '+91 98200 66666', status: 'Active', createdAt: '2025-03-01' },
  { id: 'usr-cust-1', name: 'Aarav Mehta', email: 'aarav.mehta@gmail.com', role: 'Customer', phone: '+91 98201 99887', status: 'Active', createdAt: '2025-04-12' },
];

export const initialNotifications: NotificationItem[] = [
  { id: 'notif-1', title: 'Low Stock Alert', message: 'Dolo 650mg Tablets stock is below minimum threshold (12 strips remaining).', type: 'low_stock', severity: 'warning', read: false, createdAt: '2026-11-23T20:30:00Z', link: '/inventory/low-stock' },
  { id: 'notif-2', title: 'Critical Expiry Warning', message: 'Batch BTH-AUG-991 of Augmentin 625 Duo expires in 18 days.', type: 'expiring', severity: 'error', read: false, createdAt: '2026-11-23T19:15:00Z', link: '/inventory/expiry' },
  { id: 'notif-3', title: 'Out of Stock', message: 'Accu-Chek Active 50 Strips is completely out of stock.', type: 'out_of_stock', severity: 'error', read: false, createdAt: '2026-11-23T18:00:00Z', link: '/inventory/out-of-stock' },
  { id: 'notif-4', title: 'PO Received', message: 'Purchase Order PO-2026-089 from Sun Pharma Logistics has been marked Received.', type: 'po_status', severity: 'success', read: true, createdAt: '2026-11-23T14:45:00Z', link: '/purchase-orders' },
  { id: 'notif-5', title: 'Subscriber Renewal', message: 'Subscriber Aarav Mehta renewed "Family Health Shield Plus" plan.', type: 'subscriber', severity: 'info', read: true, createdAt: '2026-11-23T11:20:00Z', link: '/subscribers' },
  { id: 'notif-6', title: 'High Value Sale', message: 'Bill #MED-2026-1049 completed for ₹12,450 (UPI).', type: 'sale', severity: 'success', read: true, createdAt: '2026-11-23T09:10:00Z', link: '/sales' },
];
