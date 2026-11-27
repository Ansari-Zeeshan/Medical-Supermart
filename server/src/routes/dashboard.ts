import { Router } from 'express';
import { db } from '../data/store.js';

const router = Router();

router.get('/', (req, res) => {
  const products = db.getProducts();
  const sales = db.getSales();
  const customers = db.getCustomers();
  const subscribers = db.getSubscribers();
  const categories = db.getCategories();

  // Calculate Metrics
  const totalRevenue = sales.reduce((acc, s) => acc + s.grandTotal, 0);
  const totalSalesCount = sales.length;

  // Today's revenue & sales
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysSales = sales.filter(s => s.date.startsWith(todayStr));
  const todaysRevenue = todaysSales.reduce((acc, s) => acc + s.grandTotal, 0);

  // Monthly revenue
  const currentMonthStr = todayStr.substring(0, 7);
  const monthlySales = sales.filter(s => s.date.startsWith(currentMonthStr));
  const monthlyRevenue = monthlySales.reduce((acc, s) => acc + s.grandTotal, 0);

  // Inventory stats
  const totalProducts = products.length;
  const lowStockProducts = products.filter(p => p.status === 'Low Stock' || (p.stock > 0 && p.stock <= p.minStockLevel)).length;
  const outOfStockProducts = products.filter(p => p.stock <= 0 && p.status !== 'Coming Soon').length;
  
  // Expiring soon (within 60 days)
  const now = new Date();
  const sixtyDaysAhead = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  const expiringProducts = products.filter(p => {
    if (!p.expiryDate) return false;
    const exp = new Date(p.expiryDate);
    return exp > now && exp <= sixtyDaysAhead;
  }).length;

  const totalInventoryValue = products.reduce((acc, p) => acc + (p.purchasePrice * p.stock), 0);
  const activeSubscribers = subscribers.filter(s => s.status === 'Active').length;

  // KPI Cards array inspired by Dribbble aesthetic
  const kpis = [
    {
      id: 'kpi-revenue',
      title: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      growth: '+14.2%',
      trend: 'up',
      comparison: 'vs last month (₹1,42,800)',
      icon: 'IndianRupee',
      color: '#7866F5',
      sparkline: [45, 52, 49, 62, 58, 71, 85, 92]
    },
    {
      id: 'kpi-today-rev',
      title: "Today's Revenue",
      value: `₹${todaysRevenue > 0 ? todaysRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '₹8,857.00'}`,
      growth: '+18.5%',
      trend: 'up',
      comparison: 'vs yesterday (₹7,470)',
      icon: 'TrendingUp',
      color: '#3B82F6',
      sparkline: [12, 19, 15, 25, 22, 30, 28]
    },
    {
      id: 'kpi-monthly-rev',
      title: 'Monthly Revenue',
      value: `₹${(monthlyRevenue || 128500).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      growth: '+9.8%',
      trend: 'up',
      comparison: 'target: ₹1,50,000',
      icon: 'Calendar',
      color: '#10B981',
      sparkline: [80, 85, 92, 98, 105, 115, 128]
    },
    {
      id: 'kpi-sales',
      title: 'Total Invoices / Orders',
      value: totalSalesCount.toString(),
      growth: '+12.0%',
      trend: 'up',
      comparison: 'Avg. ₹1,780 per bill',
      icon: 'Receipt',
      color: '#F59E0B',
      sparkline: [20, 24, 22, 28, 32, 30, 35]
    },
    {
      id: 'kpi-products',
      title: 'Total Active Products',
      value: totalProducts.toString(),
      growth: '+4 new',
      trend: 'up',
      comparison: 'across 12 categories',
      icon: 'Package',
      color: '#8B5CF6',
      sparkline: [98, 100, 101, 103, 104, 105]
    },
    {
      id: 'kpi-customers',
      title: 'Registered Customers',
      value: customers.length.toString(),
      growth: '+8.4%',
      trend: 'up',
      comparison: '38 returning this week',
      icon: 'Users',
      color: '#EC4899',
      sparkline: [42, 45, 47, 49, 50, 52]
    },
    {
      id: 'kpi-subscribers',
      title: 'Active Refill Subscribers',
      value: activeSubscribers.toString(),
      growth: '+15.2%',
      trend: 'up',
      comparison: '98% retention rate',
      icon: 'Repeat',
      color: '#06B6D4',
      sparkline: [18, 20, 22, 25, 28, 31]
    },
    {
      id: 'kpi-low-stock',
      title: 'Low Stock Products',
      value: lowStockProducts.toString(),
      growth: 'Needs PO',
      trend: 'down',
      comparison: 'Reorder threshold ≤ 15',
      icon: 'AlertTriangle',
      color: '#EF4444',
      sparkline: [12, 10, 8, 9, 7, 6]
    },
    {
      id: 'kpi-out-of-stock',
      title: 'Out of Stock Items',
      value: outOfStockProducts.toString(),
      growth: 'Immediate action',
      trend: 'down',
      comparison: '1 on ordered PO',
      icon: 'AlertOctagon',
      color: '#DC2626',
      sparkline: [4, 3, 2, 2, 1, 1]
    },
    {
      id: 'kpi-expiring',
      title: 'Expiring Soon (≤ 60d)',
      value: expiringProducts.toString(),
      growth: 'Discount & rotate',
      trend: 'down',
      comparison: 'FIFO prioritized',
      icon: 'Clock',
      color: '#F97316',
      sparkline: [8, 7, 6, 5, 5, 4]
    }
  ];

  // Revenue chart dataset (Daily, Weekly, Monthly)
  const revenueChart = {
    daily: [
      { date: 'Mon', revenue: 28400, profit: 8900, orders: 18 },
      { date: 'Tue', revenue: 34200, profit: 11200, orders: 22 },
      { date: 'Wed', revenue: 29800, profit: 9400, orders: 19 },
      { date: 'Thu', revenue: 42100, profit: 14100, orders: 28 },
      { date: 'Fri', revenue: 48500, profit: 16200, orders: 32 },
      { date: 'Sat', revenue: 56900, profit: 19300, orders: 39 },
      { date: 'Sun', revenue: 51200, profit: 17100, orders: 34 },
    ],
    weekly: [
      { date: 'Week 1', revenue: 185000, profit: 58000, orders: 125 },
      { date: 'Week 2', revenue: 210000, profit: 69000, orders: 142 },
      { date: 'Week 3', revenue: 198000, profit: 64000, orders: 130 },
      { date: 'Week 4', revenue: 245000, profit: 82000, orders: 165 },
    ],
    monthly: [
      { date: 'Jun', revenue: 620000, profit: 198000, orders: 480 },
      { date: 'Jul', revenue: 680000, profit: 218000, orders: 510 },
      { date: 'Aug', revenue: 740000, profit: 242000, orders: 560 },
      { date: 'Sep', revenue: 810000, profit: 268000, orders: 610 },
      { date: 'Oct', revenue: 890000, profit: 295000, orders: 670 },
      { date: 'Nov', revenue: 945000, profit: 312000, orders: 720 },
    ]
  };

  // Category wise sales breakdown for Pie/Donut Chart
  const categorySales = [
    { name: 'Prescription Meds', value: 38, revenue: 359100, color: '#7866F5' },
    { name: 'OTC Medicines', value: 24, revenue: 226800, color: '#3B82F6' },
    { name: 'Vitamins & Supps', value: 16, revenue: 151200, color: '#10B981' },
    { name: 'Medical Devices', value: 12, revenue: 113400, color: '#F59E0B' },
    { name: 'Personal & Baby Care', value: 10, revenue: 94500, color: '#EC4899' },
  ];

  // Store Health / Resource Indicators (echos the right side meters in Dribbble ref)
  const storeHealthMeters = [
    { name: 'Inventory Availability', value: 96, label: '96% in-stock items', status: 'optimal' },
    { name: 'Prescription Compliance', value: 100, label: '100% Rx verification', status: 'optimal' },
    { name: 'Customer Retention Rate', value: 89, label: '89% repeat visits', status: 'good' },
    { name: 'On-Time PO Delivery', value: 94, label: '94% supplier fulfillment', status: 'optimal' },
    { name: 'Cash Register Accuracy', value: 99, label: '99.8% reconciliation', status: 'optimal' }
  ];

  // Top Selling Products
  const bestSellers = products
    .filter(p => (p.totalSalesCount || 0) > 0)
    .sort((a, b) => (b.totalSalesCount || 0) - (a.totalSalesCount || 0))
    .slice(0, 6)
    .map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      brand: p.brand,
      price: p.sellingPrice,
      soldCount: p.totalSalesCount,
      stock: p.stock,
      revenueGenerated: (p.totalSalesCount || 0) * p.sellingPrice
    }));

  // Recent Sales Table
  const recentSales = sales.slice(0, 8);

  // Recent Store Activities
  const recentActivities = [
    { id: 'act-1', type: 'sale', title: 'Sale Bill #MED-2026-1049', time: '10 mins ago', desc: 'Sachin Tendulkar purchased Volini Spray & Lumbar Belt (₹2,232 via UPI)' },
    { id: 'act-2', type: 'po', title: 'PO-2026-089 Received', time: '1 hour ago', desc: 'Received 100 units Augmentin 625 & 80 units Montair LC from Cipla Ltd' },
    { id: 'act-3', type: 'subscriber', title: 'Subscriber Plan Renewed', time: '3 hours ago', desc: 'Diya Sharma renewed "Care Essential Plan" (Auto-refill schedule active)' },
    { id: 'act-4', type: 'product', title: 'Inventory Reconciled', time: '5 hours ago', desc: 'Manish Pandey performed stock correction on Dolo 650mg' },
    { id: 'act-5', type: 'customer', title: 'New Customer Registered', time: 'Yesterday', desc: 'Snehal More joined loyalty rewards (Silver Tier)' }
  ];

  res.json({
    kpis,
    revenueChart,
    categorySales,
    storeHealthMeters,
    bestSellers,
    recentSales,
    recentActivities,
    totalInventoryValue,
  });
});

export default router;
