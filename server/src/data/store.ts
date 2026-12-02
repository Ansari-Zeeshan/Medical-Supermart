import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import {
  initialCategories,
  initialSuppliers,
  initialStoreSettings,
  initialSubscriptionPlans,
  initialUsers,
  initialNotifications,
} from "./seedData.js";
import { initialProducts } from "./seedProducts.js";
import {
  initialCustomers,
  initialSubscribers,
  initialPurchaseOrders,
  initialSales,
  initialStockAdjustments,
} from "./seedOther.js";
import {
  Product,
  Category,
  Customer,
  Supplier,
  Subscriber,
  SubscriptionPlan,
  PurchaseOrder,
  SaleInvoice,
  StockAdjustment,
  ReturnRecord,
  User,
  NotificationItem,
  StoreSettings,
  CartItem,
  InventoryMovement,
  AuditLog,
} from "../types/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "../../data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export interface CustomerQueryReply {
  sender: string;
  role: string;
  text: string;
  time: string;
}

export interface CustomerQueryItem {
  id: string;
  refCode: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  attachmentName?: string;
  timestamp: string;
  read: boolean;
  starred?: boolean;
  replies: CustomerQueryReply[];
}

export interface KnowledgeDoc {
  id: string;
  title: string;
  category:
    | "Privacy Policy"
    | "Refund & Return Policy"
    | "Product & Rx Policy"
    | "Technical Support"
    | "Clinical Guidelines";
  content: string;
  updatedAt: string;
}

interface DatabaseSchema {
  categories: Category[];
  suppliers: Supplier[];
  products: Product[];
  customers: Customer[];
  subscribers: Subscriber[];
  subscriptionPlans: SubscriptionPlan[];
  purchaseOrders: PurchaseOrder[];
  sales: SaleInvoice[];
  stockAdjustments: StockAdjustment[];
  returns: ReturnRecord[];
  users: User[];
  notifications: NotificationItem[];
  settings: StoreSettings;
  inventoryMovements: InventoryMovement[];
  auditLogs: AuditLog[];
  cmsContent?: any;
  inboxQueries?: CustomerQueryItem[];
  knowledgeDocs?: KnowledgeDoc[];
}

class DataStore {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadDatabase();
  }

  private loadDatabase(): DatabaseSchema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(fileContent);

        // Ensure products have authentic seed catalog and multi-variants
        if (parsed.products) {
          const hasFefoSpam =
            parsed.products.filter(
              (p: any) => p.name === "Azithromycin 500mg (FEFO Test)",
            ).length > 2;
          if (hasFefoSpam || parsed.products.length < initialProducts.length) {
            parsed.products = initialProducts;
          } else {
            const seedMap = new Map(initialProducts.map((p) => [p.id, p]));
            parsed.products = parsed.products.map((p: any) => {
              const seed = seedMap.get(p.id);
              return seed
                ? { ...p, variants: seed.variants, flavors: seed.flavors }
                : p;
            });
            const existingIds = new Set(parsed.products.map((p: any) => p.id));
            const missing = initialProducts.filter(
              (p) => !existingIds.has(p.id),
            );
            if (missing.length > 0) {
              parsed.products = [...parsed.products, ...missing];
            }
          }
        } else {
          parsed.products = initialProducts;
        }

        // Ensure all rich initial seed sales are present
        if (parsed.sales) {
          const existingIds = new Set(parsed.sales.map((s: any) => s.id));
          const missingSales = initialSales.filter(
            (s) => !existingIds.has(s.id),
          );
          if (missingSales.length > 0) {
            parsed.sales = [...parsed.sales, ...missingSales];
          }
        } else {
          parsed.sales = initialSales;
        }
        if (
          !parsed.inventoryMovements ||
          parsed.inventoryMovements.length === 0
        ) {
          parsed.inventoryMovements = [
            {
              id: "mov-seed-1",
              type: "PURCHASE_RECEIPT",
              productId: "prod-001",
              productName: "Dolo 650 Tablet",
              sku: "MED-DOL-650",
              batchNumber: "DOL2408",
              quantityDelta: 200,
              quantityBefore: 0,
              quantityAfter: 200,
              reason: "Initial PO Inward Receipt #PO-2026-001",
              referenceType: "PurchaseOrder",
              referenceNumber: "PO-2026-001",
              actor: "Inventory Manager",
              timestamp: "2026-02-14T09:30:00.000Z",
            },
            {
              id: "mov-seed-2",
              type: "SALE",
              productId: "prod-001",
              productName: "Dolo 650 Tablet",
              sku: "MED-DOL-650",
              batchNumber: "DOL2408",
              quantityDelta: -5,
              quantityBefore: 200,
              quantityAfter: 195,
              reason: "POS Sale #MED-2026-1049",
              referenceType: "Sale",
              referenceNumber: "MED-2026-1049",
              actor: "Priya Nair",
              timestamp: "2026-02-23T14:15:00.000Z",
            },
            {
              id: "mov-seed-3",
              type: "PURCHASE_RECEIPT",
              productId: "prod-002",
              productName: "Augmentin 625 Duo Tablet",
              sku: "MED-AUG-625",
              batchNumber: "AUG2409",
              quantityDelta: 150,
              quantityBefore: 0,
              quantityAfter: 150,
              reason: "Goods Inward Receipt #PO-2026-002",
              referenceType: "PurchaseOrder",
              referenceNumber: "PO-2026-002",
              actor: "Inventory Manager",
              timestamp: "2026-02-18T11:00:00.000Z",
            },
            {
              id: "mov-seed-4",
              type: "ADJUSTMENT",
              productId: "prod-003",
              productName: "Pan 40 Tablet",
              sku: "MED-PAN-040",
              batchNumber: "PAN2410",
              quantityDelta: -2,
              quantityBefore: 85,
              quantityAfter: 83,
              reason: "Physical Audit Discrepancy Correction",
              referenceType: "StockAdjustment",
              actor: "Dr. Rajesh Sharma",
              timestamp: "2026-02-22T16:45:00.000Z",
            },
          ];
        }
        if (!parsed.auditLogs || parsed.auditLogs.length === 0) {
          parsed.auditLogs = [
            {
              id: "aud-seed-1",
              eventType: "LOGIN",
              severity: "info",
              actorName: "Dr. Rajesh Sharma",
              actorRole: "Store Owner",
              details: "Admin console sign-in from 192.168.1.10",
              timestamp: "2026-02-24T08:00:00.000Z",
            },
            {
              id: "aud-seed-2",
              eventType: "PURCHASE_RECEIPT",
              severity: "info",
              actorName: "Inventory Manager",
              actorRole: "Manager",
              details:
                "Processed goods inward for PO #PO-2026-001 (Cipla Distribution Ltd)",
              entityType: "PurchaseOrder",
              entityId: "PO-2026-001",
              timestamp: "2026-02-14T09:30:00.000Z",
            },
            {
              id: "aud-seed-3",
              eventType: "SALE",
              severity: "info",
              actorName: "Priya Nair",
              actorRole: "Pharmacist",
              details:
                "Billed invoice #MED-2026-1049 for ₹1,850 via UPI (Aarav Mehta)",
              entityType: "Sale",
              entityId: "MED-2026-1049",
              timestamp: "2026-02-23T14:15:00.000Z",
            },
            {
              id: "aud-seed-4",
              eventType: "STOCK_ADJUSTMENT",
              severity: "warning",
              actorName: "Dr. Rajesh Sharma",
              actorRole: "Store Owner",
              details:
                "Manual audit stock adjustment on Pan 40 Tablet (-2 units)",
              entityType: "Product",
              entityId: "prod-003",
              timestamp: "2026-02-22T16:45:00.000Z",
            },
          ];
        }
        return parsed;
      }
    } catch (err) {
      console.warn(
        "Could not read existing db.json, initializing from seeds:",
        err,
      );
    }

    const initialData: DatabaseSchema = {
      categories: initialCategories,
      suppliers: initialSuppliers,
      products: initialProducts,
      customers: initialCustomers,
      subscribers: initialSubscribers,
      subscriptionPlans: initialSubscriptionPlans,
      purchaseOrders: initialPurchaseOrders,
      sales: initialSales,
      stockAdjustments: initialStockAdjustments,
      returns: [],
      users: initialUsers,
      notifications: initialNotifications,
      settings: initialStoreSettings,
      inventoryMovements: [
        {
          id: "mov-init-1",
          type: "PURCHASE_RECEIPT",
          productId: "p-1",
          productName: "Augmentin 625 Duo Tablet",
          sku: "MED-AUG-625",
          batchNumber: "AUG2409",
          quantityDelta: 240,
          quantityBefore: 0,
          quantityAfter: 240,
          reason: "Initial Inward PO-2026-001",
          referenceType: "PurchaseOrder",
          referenceNumber: "PO-2026-001",
          actor: "Inventory Manager",
          timestamp: "2026-02-15T10:00:00.000Z",
        },
        {
          id: "mov-init-2",
          type: "SALE",
          productId: "p-1",
          productName: "Augmentin 625 Duo Tablet",
          sku: "MED-AUG-625",
          batchNumber: "AUG2409",
          quantityDelta: -2,
          quantityBefore: 240,
          quantityAfter: 238,
          reason: "Retail Sale Bill #MED-2026-1048",
          referenceType: "Sale",
          referenceNumber: "MED-2026-1048",
          actor: "Priya Nair",
          timestamp: "2026-02-23T11:20:00.000Z",
        },
      ],
      auditLogs: [
        {
          id: "aud-init-1",
          eventType: "LOGIN",
          severity: "info",
          actorName: "Dr. Rajesh Sharma",
          actorRole: "Store Owner",
          details: "User logged in successfully via console auth",
          timestamp: "2026-02-23T09:00:00.000Z",
        },
        {
          id: "aud-init-2",
          eventType: "SALE",
          severity: "info",
          actorName: "Priya Nair",
          actorRole: "Pharmacist",
          details: "Completed Sale Invoice #MED-2026-1048 for ₹1,850 via UPI",
          entityType: "Sale",
          entityId: "MED-2026-1048",
          timestamp: "2026-02-23T11:20:00.000Z",
        },
      ],
    };

    this.saveToDisk(initialData);
    return initialData;
  }

  private saveToDisk(dataToSave = this.data) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2), "utf-8");
    } catch (err) {
      console.error("Error saving db.json:", err);
    }
  }

  // --- CATEGORIES ---
  getCategories(): Category[] {
    return this.data.categories;
  }
  addCategory(category: Category): Category {
    this.data.categories.push(category);
    this.saveToDisk();
    return category;
  }
  updateCategory(id: string, updates: Partial<Category>): Category | null {
    const idx = this.data.categories.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    this.data.categories[idx] = { ...this.data.categories[idx], ...updates };
    this.saveToDisk();
    return this.data.categories[idx];
  }
  deleteCategory(id: string): boolean {
    const initLen = this.data.categories.length;
    this.data.categories = this.data.categories.filter((c) => c.id !== id);
    if (this.data.categories.length !== initLen) {
      this.saveToDisk();
      return true;
    }
    return false;
  }

  // --- PRODUCTS ---
  getProducts(): Product[] {
    return this.data.products;
  }
  getProductById(id: string): Product | undefined {
    return this.data.products.find((p) => p.id === id);
  }
  addProduct(product: Product): Product {
    this.data.products.unshift(product);
    // Update category productCount
    const cat = this.data.categories.find((c) => c.name === product.category);
    if (cat) cat.productCount++;
    this.saveToDisk();
    return product;
  }
  updateProduct(id: string, updates: Partial<Product>): Product | null {
    const idx = this.data.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    this.data.products[idx] = { ...this.data.products[idx], ...updates };
    // update status automatically based on stock
    if (typeof updates.stock === "number") {
      const p = this.data.products[idx];
      if (p.status !== "Coming Soon" && p.status !== "Discontinued") {
        if (p.stock <= 0) p.status = "Out of Stock";
        else if (p.stock <= p.minStockLevel) p.status = "Low Stock";
        else p.status = "In Stock";
      }
    }
    this.saveToDisk();
    return this.data.products[idx];
  }
  deleteProduct(id: string): boolean {
    const p = this.data.products.find((item) => item.id === id);
    if (!p) return false;
    this.data.products = this.data.products.filter((item) => item.id !== id);
    const cat = this.data.categories.find((c) => c.name === p.category);
    if (cat && cat.productCount > 0) cat.productCount--;
    this.saveToDisk();
    return true;
  }

  // --- CUSTOMERS ---
  getCustomers(): Customer[] {
    return this.data.customers;
  }
  getCustomerById(id: string): Customer | undefined {
    return this.data.customers.find((c) => c.id === id);
  }
  addCustomer(customer: Customer): Customer {
    this.data.customers.unshift(customer);
    this.saveToDisk();
    return customer;
  }
  updateCustomer(id: string, updates: Partial<Customer>): Customer | null {
    const idx = this.data.customers.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    this.data.customers[idx] = { ...this.data.customers[idx], ...updates };
    this.saveToDisk();
    return this.data.customers[idx];
  }

  // --- SUBSCRIBERS & PLANS ---
  getSubscribers(): Subscriber[] {
    return this.data.subscribers;
  }
  getSubscriptionPlans(): SubscriptionPlan[] {
    return this.data.subscriptionPlans;
  }
  addSubscriber(sub: Subscriber): Subscriber {
    this.data.subscribers.unshift(sub);
    const cust = this.data.customers.find((c) => c.id === sub.customerId);
    if (cust) {
      cust.subscriptionId = sub.id;
      cust.subscriptionStatus = "Active";
    }
    this.saveToDisk();
    return sub;
  }
  updateSubscriber(
    id: string,
    updates: Partial<Subscriber>,
  ): Subscriber | null {
    const idx = this.data.subscribers.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    this.data.subscribers[idx] = { ...this.data.subscribers[idx], ...updates };
    this.saveToDisk();
    return this.data.subscribers[idx];
  }

  // --- SUPPLIERS ---
  getSuppliers(): Supplier[] {
    return this.data.suppliers;
  }
  addSupplier(supplier: Supplier): Supplier {
    this.data.suppliers.unshift(supplier);
    this.saveToDisk();
    return supplier;
  }
  updateSupplier(id: string, updates: Partial<Supplier>): Supplier | null {
    const idx = this.data.suppliers.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    this.data.suppliers[idx] = { ...this.data.suppliers[idx], ...updates };
    this.saveToDisk();
    return this.data.suppliers[idx];
  }

  // --- PURCHASE ORDERS ---
  getPurchaseOrders(): PurchaseOrder[] {
    return this.data.purchaseOrders;
  }
  addPurchaseOrder(po: PurchaseOrder): PurchaseOrder {
    this.data.purchaseOrders.unshift(po);
    this.saveToDisk();
    return po;
  }
  updatePurchaseOrder(
    id: string,
    updates: Partial<PurchaseOrder>,
  ): PurchaseOrder | null {
    const idx = this.data.purchaseOrders.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    this.data.purchaseOrders[idx] = {
      ...this.data.purchaseOrders[idx],
      ...updates,
    };
    this.saveToDisk();
    return this.data.purchaseOrders[idx];
  }
  // Receive PO: increases product stock and adds batches
  receivePurchaseOrder(
    id: string,
    receivedData: {
      items: {
        productId: string;
        receivedQty: number;
        batchNumber: string;
        expiryDate: string;
        purchaseCost: number;
      }[];
    },
  ): PurchaseOrder | null {
    const po = this.data.purchaseOrders.find((p) => p.id === id);
    if (!po) return null;

    receivedData.items.forEach((rec) => {
      const prod = this.data.products.find((p) => p.id === rec.productId);
      if (prod) {
        const qtyBefore = prod.stock;
        prod.stock += rec.receivedQty;
        prod.batchNumber = rec.batchNumber;
        prod.expiryDate = rec.expiryDate;
        prod.purchasePrice = rec.purchaseCost;
        if (prod.stock > prod.minStockLevel) prod.status = "In Stock";
        else if (prod.stock > 0) prod.status = "Low Stock";

        // Add to product batches
        if (!prod.batches) prod.batches = [];
        prod.batches.push({
          id: `b-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: prod.id,
          batchNumber: rec.batchNumber,
          mfgDate: new Date().toISOString().split("T")[0],
          expiryDate: rec.expiryDate,
          purchaseCost: rec.purchaseCost,
          sellingPrice: prod.sellingPrice,
          mrp: prod.mrp,
          initialQuantity: rec.receivedQty,
          currentStock: rec.receivedQty,
          supplierId: po.supplierId,
          status: "Active",
        });

        // Record Inventory Movement
        this.addInventoryMovement({
          type: "PURCHASE_RECEIPT",
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          batchNumber: rec.batchNumber,
          quantityDelta: rec.receivedQty,
          quantityBefore: qtyBefore,
          quantityAfter: prod.stock,
          reason: `Goods Received PO #${po.orderNumber}`,
          referenceType: "PurchaseOrder",
          referenceId: po.id,
          referenceNumber: po.orderNumber,
          actor: "Store Manager",
        });
      }

      // update PO item received qty
      const poItem = po.items.find((i) => i.productId === rec.productId);
      if (poItem) {
        poItem.receivedQuantity =
          (poItem.receivedQuantity || 0) + rec.receivedQty;
        poItem.batchNumber = rec.batchNumber;
        poItem.expiryDate = rec.expiryDate;
      }
    });

    po.status = "Received";
    po.receivedDate = new Date().toISOString().split("T")[0];

    this.addAuditLog({
      eventType: "PURCHASE_RECEIPT",
      severity: "info",
      actorName: "Store Manager",
      actorRole: "Manager",
      details: `Received inward goods for PO #${po.orderNumber} from ${po.supplierName}`,
      entityType: "PurchaseOrder",
      entityId: po.orderNumber,
    });

    this.saveToDisk();
    return po;
  }

  // --- SALES & POS ---
  getSales(): SaleInvoice[] {
    return this.data.sales;
  }
  getSaleById(id: string): SaleInvoice | undefined {
    return this.data.sales.find((s) => s.id === id);
  }
  getSaleByBillNumber(billNumber: string): SaleInvoice | undefined {
    return this.data.sales.find(
      (s) => s.billNumber.toLowerCase() === billNumber.toLowerCase(),
    );
  }

  createSale(
    saleData: Omit<SaleInvoice, "id" | "billNumber" | "date"> & {
      billNumber?: string;
    },
  ): SaleInvoice {
    const invoiceCount = this.data.sales.length + 1050;
    const billNumber =
      saleData.billNumber ||
      `${this.data.settings.invoicePrefix || "MED-2026-"}${invoiceCount}`;
    const newInvoice: SaleInvoice = {
      ...saleData,
      id: `inv-${Date.now()}`,
      billNumber,
      date: new Date().toISOString(),
      status: "Completed",
    };

    // Automated Inventory Deduction & FIFO Batch Allocation
    newInvoice.items.forEach((item: CartItem & { baseUnitsToDeduct?: number; variantId?: string }) => {
      const prod = this.data.products.find((p) => p.id === item.productId);
      if (prod) {
        const qtyBefore = prod.stock;
        const deductUnits = Number(item.baseUnitsToDeduct) || Number(item.quantity);
        prod.stock = Math.max(0, prod.stock - deductUnits);
        prod.totalSalesCount = (prod.totalSalesCount || 0) + deductUnits;
        if (item.variantId && Array.isArray(prod.variants)) {
          const v = prod.variants.find((vr) => vr.id === item.variantId);
          if (v) v.stock = Math.max(0, v.stock - deductUnits);
        }

        // Auto update product status
        if (prod.stock <= 0) prod.status = "Out of Stock";
        else if (prod.stock <= prod.minStockLevel) prod.status = "Low Stock";
        else prod.status = "In Stock";

        // Deduct from batches using FIFO if available
        if (prod.batches && prod.batches.length > 0) {
          let qtyToDeduct = deductUnits;
          // Sort batches by earliest expiry date (FIFO)
          prod.batches.sort(
            (a, b) =>
              new Date(a.expiryDate).getTime() -
              new Date(b.expiryDate).getTime(),
          );
          for (const b of prod.batches) {
            if (qtyToDeduct <= 0) break;
            const deduction = Math.min(b.currentStock, qtyToDeduct);
            b.currentStock -= deduction;
            qtyToDeduct -= deduction;
            if (b.currentStock <= 0) b.status = "Expired";
          }
        }

        // Record Inventory Movement
        this.addInventoryMovement({
          type: "SALE",
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          batchNumber: item.batchNumber || prod.batchNumber,
          quantityDelta: -deductUnits,
          quantityBefore: qtyBefore,
          quantityAfter: prod.stock,
          reason: `Sale Bill #${newInvoice.billNumber}`,
          referenceType: "Sale",
          referenceId: newInvoice.id,
          referenceNumber: newInvoice.billNumber,
          actor: newInvoice.staffName || "Cashier",
        });
      }
    });

    // Update customer stats & loyalty points
    if (newInvoice.customerId) {
      const cust = this.data.customers.find(
        (c) => c.id === newInvoice.customerId,
      );
      if (cust) {
        cust.totalPurchases = (cust.totalPurchases || 0) + 1;
        cust.totalSpent = (cust.totalSpent || 0) + newInvoice.grandTotal;
        cust.lastPurchaseDate = new Date().toISOString().split("T")[0];
        const pointsEarned = Math.floor(
          (newInvoice.grandTotal / 100) *
            (this.data.settings.loyaltyPointsPer100 || 5),
        );
        cust.loyaltyPoints = (cust.loyaltyPoints || 0) + pointsEarned;
        if (cust.totalSpent > 50000) cust.loyaltyTier = "Platinum";
        else if (cust.totalSpent > 25000) cust.loyaltyTier = "Gold";
        else if (cust.totalSpent > 10000) cust.loyaltyTier = "Silver";
      }
    }

    this.data.sales.unshift(newInvoice);

    // Audit Log
    this.addAuditLog({
      eventType: "SALE",
      severity: "info",
      actorName: newInvoice.staffName || "Cashier",
      actorRole: "Pharmacist",
      details: `Sale Bill #${newInvoice.billNumber} created for ₹${newInvoice.grandTotal} (${newInvoice.paymentMethod})`,
      entityType: "Sale",
      entityId: newInvoice.billNumber,
    });

    // Add notification for sale
    this.addNotification({
      id: `notif-${Date.now()}`,
      title: "New Sale Completed",
      message: `Bill #${newInvoice.billNumber} of ₹${newInvoice.grandTotal.toLocaleString("en-IN")} completed via ${newInvoice.paymentMethod}.`,
      type: "sale",
      severity: "success",
      read: false,
      link: `/sales`,
      createdAt: new Date().toISOString(),
    });

    this.saveToDisk();
    return newInvoice;
  }

  // --- RETURNS & REFUNDS ---
  getReturns(): ReturnRecord[] {
    return this.data.returns;
  }
  processReturn(
    returnData: Omit<ReturnRecord, "id" | "returnNumber" | "date">,
  ): ReturnRecord {
    const returnNumber = `RET-2026-${String(this.data.returns.length + 1).padStart(4, "0")}`;
    const newReturn: ReturnRecord = {
      ...returnData,
      id: `ret-${Date.now()}`,
      returnNumber,
      date: new Date().toISOString(),
      status: "Processed",
    };

    // Update original invoice status
    const inv = this.data.sales.find(
      (s) =>
        s.id === returnData.originalInvoiceId ||
        s.billNumber === returnData.billNumber,
    );
    if (inv) {
      inv.status = "Partially Refunded";
    }

    // Restock items if condition is 'Restockable'
    returnData.items.forEach((retItem) => {
      if (retItem.condition === "Restockable") {
        const prod = this.data.products.find((p) => p.id === retItem.productId);
        if (prod) {
          const qtyBefore = prod.stock;
          prod.stock += retItem.quantity;
          if (prod.stock > prod.minStockLevel) prod.status = "In Stock";
          else if (prod.stock > 0) prod.status = "Low Stock";

          this.addInventoryMovement({
            type: "RETURN_RESTOCK",
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            batchNumber: retItem.batchNumber,
            quantityDelta: retItem.quantity,
            quantityBefore: qtyBefore,
            quantityAfter: prod.stock,
            reason: `Return Restock #${newReturn.returnNumber} (${retItem.reason})`,
            referenceType: "Return",
            referenceId: newReturn.id,
            referenceNumber: newReturn.returnNumber,
            actor: returnData.staffName || "Pharmacist",
          });
        }
      }
    });

    this.addAuditLog({
      eventType: "RETURN",
      severity: "info",
      actorName: returnData.staffName || "Pharmacist",
      actorRole: "Pharmacist",
      details: `Processed Return #${newReturn.returnNumber} for Bill #${returnData.billNumber} (Refund: ₹${returnData.totalRefund})`,
      entityType: "Return",
      entityId: newReturn.returnNumber,
    });

    this.data.returns.unshift(newReturn);
    this.saveToDisk();
    return newReturn;
  }

  // --- STOCK ADJUSTMENT ---
  getStockAdjustments(): StockAdjustment[] {
    return this.data.stockAdjustments;
  }
  createStockAdjustment(
    adj: Omit<StockAdjustment, "id" | "date">,
  ): StockAdjustment {
    const newAdj: StockAdjustment = {
      ...adj,
      id: `adj-${Date.now()}`,
      date: new Date().toISOString(),
    };

    const prod = this.data.products.find((p) => p.id === adj.productId);
    if (prod) {
      const qtyBefore = prod.stock;
      prod.stock = adj.quantityAfter;
      if (prod.stock <= 0) prod.status = "Out of Stock";
      else if (prod.stock <= prod.minStockLevel) prod.status = "Low Stock";
      else prod.status = "In Stock";

      this.addInventoryMovement({
        type: "ADJUSTMENT",
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        batchNumber: adj.batchNumber || prod.batchNumber,
        quantityDelta: adj.quantityChanged,
        quantityBefore: qtyBefore,
        quantityAfter: prod.stock,
        reason: `${adj.reason}${adj.notes ? ` - ${adj.notes}` : ""}`,
        referenceType: "StockAdjustment",
        referenceId: newAdj.id,
        actor: adj.staffName || "Manager",
      });

      this.addAuditLog({
        eventType: "STOCK_ADJUSTMENT",
        severity: "warning",
        actorName: adj.staffName || "Manager",
        actorRole: "Manager",
        details: `Adjusted stock for ${prod.name} (${adj.quantityChanged > 0 ? "+" : ""}${adj.quantityChanged}): ${adj.reason}`,
        entityType: "Product",
        entityId: prod.id,
      });
    }

    this.data.stockAdjustments.unshift(newAdj);
    this.saveToDisk();
    return newAdj;
  }

  save(): void {
    this.saveToDisk();
  }

  // --- USERS & STAFF ---
  getUsers(): User[] {
    return this.data.users;
  }
  addUser(user: User): User {
    this.data.users.push(user);
    this.saveToDisk();
    return user;
  }
  updateUser(id: string, updates: Partial<User>): User | null {
    const idx = this.data.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.saveToDisk();
    return this.data.users[idx];
  }
  deleteUser(id: string): boolean {
    const idx = this.data.users.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    this.data.users.splice(idx, 1);
    this.saveToDisk();
    return true;
  }

  // --- NOTIFICATIONS ---
  getNotifications(): NotificationItem[] {
    return this.data.notifications;
  }
  addNotification(notif: NotificationItem): NotificationItem {
    this.data.notifications.unshift(notif);
    this.saveToDisk();
    return notif;
  }
  markNotificationAsRead(id: string): boolean {
    const n = this.data.notifications.find((item) => item.id === id);
    if (n) {
      n.read = true;
      this.saveToDisk();
      return true;
    }
    return false;
  }
  markAllNotificationsRead(): void {
    this.data.notifications.forEach((n) => {
      n.read = true;
    });
    this.saveToDisk();
  }
  clearNotifications(): void {
    this.data.notifications = [];
    this.saveToDisk();
  }

  // --- SETTINGS ---
  getSettings(): StoreSettings {
    return this.data.settings;
  }
  updateSettings(updates: Partial<StoreSettings>): StoreSettings {
    this.data.settings = { ...this.data.settings, ...updates };
    this.addAuditLog({
      eventType: "SETTINGS_CHANGE",
      severity: "warning",
      actorName: "Store Owner",
      actorRole: "Store Owner",
      details: `Updated store configuration parameters: ${Object.keys(updates).join(", ")}`,
      entityType: "StoreSettings",
      entityId: "settings",
    });
    this.saveToDisk();
    return this.data.settings;
  }

  // --- INVENTORY MOVEMENTS LEDGER ---
  getInventoryMovements(productId?: string): InventoryMovement[] {
    if (productId) {
      return this.data.inventoryMovements.filter(
        (m) => m.productId === productId,
      );
    }
    return this.data.inventoryMovements;
  }

  addInventoryMovement(
    mov: Omit<InventoryMovement, "id" | "timestamp">,
  ): InventoryMovement {
    const newMov: InventoryMovement = {
      ...mov,
      id: `mov-${Date.now()}-${crypto.randomInt(1000, 9999)}`,
      timestamp: new Date().toISOString(),
    };
    this.data.inventoryMovements.unshift(newMov);
    // Keep max 2000 ledger entries in JSON store
    if (this.data.inventoryMovements.length > 2000) {
      this.data.inventoryMovements.length = 2000;
    }
    this.saveToDisk();
    return newMov;
  }

  // --- AUDIT LOGS ---
  getAuditLogs(): AuditLog[] {
    return this.data.auditLogs;
  }

  addAuditLog(log: Omit<AuditLog, "id" | "timestamp">): AuditLog {
    const newLog: AuditLog = {
      ...log,
      id: `aud-${Date.now()}-${crypto.randomInt(1000, 9999)}`,
      timestamp: new Date().toISOString(),
    };
    this.data.auditLogs.unshift(newLog);
    // Keep max 2000 audit logs
    if (this.data.auditLogs.length > 2000) {
      this.data.auditLogs.length = 2000;
    }
    this.saveToDisk();
    return newLog;
  }

  // --- CMS CONTENT (Firebase CDN URLs & Storefront Content) ---
  getCmsContent(): any | null {
    return this.data.cmsContent ?? null;
  }

  saveCmsContent(content: any): any {
    this.data.cmsContent = content;
    this.saveToDisk();
    return this.data.cmsContent;
  }

  // --- CUSTOMER QUERIES / INBOX ---
  getInboxQueries(): CustomerQueryItem[] {
    if (!Array.isArray(this.data.inboxQueries)) {
      this.data.inboxQueries = [];
    }
    return this.data.inboxQueries;
  }

  addInboxQuery(
    input: Omit<CustomerQueryItem, "id" | "timestamp" | "read" | "replies">,
  ): CustomerQueryItem {
    if (!Array.isArray(this.data.inboxQueries)) {
      this.data.inboxQueries = [];
    }
    const item: CustomerQueryItem = {
      ...input,
      id: `inq-${Date.now()}-${crypto.randomInt(100, 999)}`,
      timestamp: new Date().toISOString(),
      read: false,
      starred: false,
      replies: [],
    };
    this.data.inboxQueries.unshift(item);

    // Also push an unread notification for Admin bell
    this.data.notifications.unshift({
      id: `notif-${Date.now()}`,
      type: "subscriber",
      title: `New Customer Query: ${item.subject}`,
      message: `${item.name} (${item.email}) sent a message (${item.refCode}).`,
      timestamp: new Date().toISOString(),
      read: false,
    });

    this.saveToDisk();
    return item;
  }

  updateInboxQuery(
    id: string,
    patch: Partial<CustomerQueryItem>,
  ): CustomerQueryItem | null {
    if (!Array.isArray(this.data.inboxQueries)) return null;
    const idx = this.data.inboxQueries.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    this.data.inboxQueries[idx] = { ...this.data.inboxQueries[idx], ...patch };
    this.saveToDisk();
    return this.data.inboxQueries[idx];
  }

  deleteInboxQuery(id: string): boolean {
    if (!Array.isArray(this.data.inboxQueries)) return false;
    const before = this.data.inboxQueries.length;
    this.data.inboxQueries = this.data.inboxQueries.filter((q) => q.id !== id);
    if (this.data.inboxQueries.length !== before) {
      this.saveToDisk();
      return true;
    }
    return false;
  }

  // --- RAG KNOWLEDGE BASE / GUIDELINES ---
  getKnowledgeDocs(): KnowledgeDoc[] {
    if (
      !Array.isArray(this.data.knowledgeDocs) ||
      this.data.knowledgeDocs.length === 0
    ) {
      this.data.knowledgeDocs = [
        {
          id: "kb-privacy",
          title: "Mediseba Privacy & DPDP Act 2023 Policy",
          category: "Privacy Policy",
          content:
            "Mediseba strictly protects patient medical records, prescriptions, and personal contact information under the Digital Personal Data Protection (DPDP) Act 2023. Prescriptions are encrypted and reviewed solely by licensed B.Pharm pharmacists. We never sell or share customer data with third-party advertisers.",
          updatedAt: new Date().toISOString(),
        },
        {
          id: "kb-refund",
          title: "Refund, Return & Replacement Policy",
          category: "Refund & Return Policy",
          content:
            "Unopened, tamper-evident OTC healthcare items and daily wellness goods may be returned within 7 days of delivery for a full refund or replacement. Under the Drugs and Cosmetics Act 1940, opened prescription medicines, refrigerated 2°C–8°C cold-chain biologics/insulin, and infant formulas cannot be returned unless damaged or incorrect upon delivery. Approved refunds are processed within 3–5 business days to the original payment method.",
          updatedAt: new Date().toISOString(),
        },
        {
          id: "kb-rx",
          title: "Prescription Verification & Product Availability Policy",
          category: "Product & Rx Policy",
          content:
            "Schedule H and H1 medicines require a valid doctor prescription with RMP registration number. Our registered pharmacists verify uploaded prescriptions within 10 minutes before dispatch. Express 2-hour delivery is available across Mumbai Central (free on orders above ₹499).",
          updatedAt: new Date().toISOString(),
        },
        {
          id: "kb-tech",
          title: "Technical & Account Support Guidelines",
          category: "Technical Support",
          content:
            "Customers can sign in using Google, Facebook, Email & Password, or Mobile OTP. Sessions automatically log out after 1 hour of inactivity for security. Guests can browse and add items to their bag for their current browser session, and must sign in to complete checkout. For order tracking, use Track Order with your Order ID (e.g., MED-ORD-8821). For technical issues, submit a query via Contact Us.",
          updatedAt: new Date().toISOString(),
        },
        {
          id: "kb-clinical",
          title: "General Symptom & Fever Educational Guidelines",
          category: "Clinical Guidelines",
          content:
            "For mild fever or body ache, general educational guidance includes staying hydrated with oral rehydration salts (ORS) and rest; over-the-counter antipyretics such as Paracetamol are commonly discussed for temporary fever relief, while seeking urgent medical care if fever exceeds 102°F (38.9°C), lasts beyond 48 hours, or is accompanied by breathing difficulty or rash. Never take any pill or medication without proper consultation and approval from a licensed doctor.",
          updatedAt: new Date().toISOString(),
        },
      ];
      this.saveToDisk();
    }
    return this.data.knowledgeDocs;
  }

  saveKnowledgeDocs(docs: KnowledgeDoc[]): KnowledgeDoc[] {
    this.data.knowledgeDocs = docs;
    this.saveToDisk();
    return this.data.knowledgeDocs;
  }
}

export const db = new DataStore();
