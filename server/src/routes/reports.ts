import { Router } from 'express';
import { db } from '../data/store.js';

const router = Router();

router.get('/summary', (req, res) => {
  const sales = db.getSales();
  const products = db.getProducts();
  const returns = db.getReturns();
  const customers = db.getCustomers();
  const suppliers = db.getSuppliers();

  const totalGrossRevenue = sales.reduce((acc, s) => acc + s.subtotal, 0);
  const totalItemDiscounts = sales.reduce((acc, s) => acc + (s.itemDiscounts || 0), 0);
  const totalCartDiscounts = sales.reduce((acc, s) => acc + (s.cartDiscount || 0), 0);
  const totalTax = sales.reduce((acc, s) => acc + (s.taxAmount || 0), 0);
  const totalNetRevenue = sales.reduce((acc, s) => acc + s.grandTotal, 0);
  const totalRefunds = returns.reduce((acc, r) => acc + (r.totalRefund || 0), 0);

  // Estimated Cost of Goods Sold (COGS)
  let totalCogs = 0;
  sales.forEach(sale => {
    sale.items.forEach(it => {
      const prod = products.find(p => p.id === it.productId);
      const unitCost = prod ? prod.purchasePrice : it.unitPrice * 0.75;
      totalCogs += unitCost * it.quantity;
    });
  });

  const estimatedGrossProfit = Math.max(0, totalNetRevenue - totalRefunds - totalCogs);
  const grossProfitMargin = totalNetRevenue > 0 ? ((estimatedGrossProfit / totalNetRevenue) * 100).toFixed(1) : 0;
  const avgBillValue = sales.length > 0 ? (totalNetRevenue / sales.length).toFixed(2) : 0;

  // Category Profitability Breakdown
  const categories = db.getCategories();
  const categoryReport = categories.map(cat => {
    let catRevenue = 0;
    let catCost = 0;
    let catUnitsSold = 0;

    sales.forEach(s => {
      s.items.forEach(it => {
        const prod = products.find(p => p.id === it.productId);
        if (prod && prod.category.toLowerCase() === cat.name.toLowerCase()) {
          catRevenue += it.total;
          catCost += prod.purchasePrice * it.quantity;
          catUnitsSold += it.quantity;
        }
      });
    });

    const catProfit = catRevenue - catCost;
    return {
      category: cat.name,
      revenue: Number(catRevenue.toFixed(2)),
      cost: Number(catCost.toFixed(2)),
      grossProfit: Number(catProfit.toFixed(2)),
      unitsSold: catUnitsSold,
      marginPercent: catRevenue > 0 ? Number(((catProfit / catRevenue) * 100).toFixed(1)) : 0
    };
  });

  // Top 10 High Margin Products
  const topProfitProducts = products
    .filter(p => (p.totalSalesCount || 0) > 0)
    .map(p => {
      const unitMargin = p.sellingPrice - p.purchasePrice;
      const totalMargin = unitMargin * (p.totalSalesCount || 0);
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        brand: p.brand,
        cost: p.purchasePrice,
        price: p.sellingPrice,
        unitMargin: Number(unitMargin.toFixed(2)),
        unitsSold: p.totalSalesCount,
        totalMargin: Number(totalMargin.toFixed(2)),
        marginPercent: Number(((unitMargin / p.sellingPrice) * 100).toFixed(1))
      };
    })
    .sort((a, b) => b.totalMargin - a.totalMargin)
    .slice(0, 10);

  // Inventory Health Summary
  const inventoryValueAtCost = products.reduce((acc, p) => acc + (p.purchasePrice * p.stock), 0);
  const inventoryValueAtRetail = products.reduce((acc, p) => acc + (p.sellingPrice * p.stock), 0);
  const potentialStockProfit = inventoryValueAtRetail - inventoryValueAtCost;

  // Payment Breakdown
  const paymentBreakdown = {
    Cash: sales.filter(s => s.paymentMethod === 'Cash').reduce((acc, s) => acc + s.grandTotal, 0),
    UPI: sales.filter(s => s.paymentMethod === 'UPI').reduce((acc, s) => acc + s.grandTotal, 0),
    Card: sales.filter(s => s.paymentMethod === 'Card').reduce((acc, s) => acc + s.grandTotal, 0),
    Split: sales.filter(s => s.paymentMethod === 'Split').reduce((acc, s) => acc + s.grandTotal, 0),
  };

  res.json({
    revenue: {
      totalGrossRevenue,
      totalItemDiscounts,
      totalCartDiscounts,
      totalTax,
      totalNetRevenue,
      totalRefunds,
      cogs: Number(totalCogs.toFixed(2)),
      estimatedGrossProfit: Number(estimatedGrossProfit.toFixed(2)),
      grossProfitMargin,
      totalInvoices: sales.length,
      avgBillValue
    },
    categoryReport,
    topProfitProducts,
    inventory: {
      inventoryValueAtCost,
      inventoryValueAtRetail,
      potentialStockProfit
    },
    paymentBreakdown
  });
});

export default router;
