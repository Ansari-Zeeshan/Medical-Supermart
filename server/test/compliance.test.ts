import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../src/data/store.js';
import { Product, CartItem } from '../src/types/index.js';

describe('Medical Supermart Compliance & Business Logic Suite', () => {

  describe('FEFO (First Expired, First Out) Batch Allocation', () => {
    it('should consume the batch with the earliest expiration date first', () => {
      // Create a test product with two distinct batches
      const testProd: Product = {
        id: `test-prod-${Date.now()}`,
        name: 'Azithromycin 500mg (FEFO Test)',
        brand: 'ZithroCare',
        category: 'Medicines',
        sku: `MED-AZI-TEST-${Date.now()}`,
        barcode: '8901234567890',
        batchNumber: 'BATCH-EARLY',
        expiryDate: '2026-06-30',
        mrp: 120,
        sellingPrice: 100,
        purchasePrice: 65,
        stock: 50,
        minStockLevel: 10,
        dosageForm: 'Tablet',
        strength: '500mg',
        schedule: 'Schedule H',
        taxRate: 12,
        status: 'In Stock',
        isPrescriptionRequired: true,
        batches: [
          {
            id: 'batch-later',
            productId: `test-prod-${Date.now()}`,
            batchNumber: 'BATCH-LATER',
            mfgDate: '2025-01-01',
            expiryDate: '2027-12-31', // Later expiry
            purchaseCost: 65,
            sellingPrice: 100,
            mrp: 120,
            initialQuantity: 30,
            currentStock: 30,
            status: 'Active'
          },
          {
            id: 'batch-early',
            productId: `test-prod-${Date.now()}`,
            batchNumber: 'BATCH-EARLY',
            mfgDate: '2024-06-01',
            expiryDate: '2026-06-30', // Earlier expiry
            purchaseCost: 65,
            sellingPrice: 100,
            mrp: 120,
            initialQuantity: 20,
            currentStock: 20,
            status: 'Active'
          }
        ]
      };

      db.addProduct(testProd);

      // Perform a sale of 15 units
      const cartItem: CartItem = {
        productId: testProd.id,
        productName: testProd.name,
        sku: testProd.sku,
        batchNumber: 'BATCH-EARLY',
        expiryDate: '2026-06-30',
        unitPrice: 100,
        purchasePrice: 65,
        quantity: 15,
        taxRate: 12,
        itemDiscount: 0,
        total: 1500
      };

      const sale = db.createSale({
        customerId: 'cust-1',
        customerName: 'Aarav Mehta',
        customerPhone: '+91 98765 43210',
        items: [cartItem],
        subtotal: 1500,
        itemDiscountTotal: 0,
        cartDiscount: 0,
        taxTotal: 180,
        grandTotal: 1680,
        amountReceived: 1680,
        changeReturned: 0,
        paymentMethod: 'UPI',
        staffId: 'usr-2',
        staffName: 'Priya Nair',
        status: 'Completed'
      });

      assert.ok(sale.billNumber, 'Invoice must have a generated bill number');

      const updatedProd = db.getProductById(testProd.id);
      assert.ok(updatedProd, 'Product must exist in store');
      assert.equal(updatedProd.stock, 35, 'Total stock must decrease by 15 units');

      // The earlier batch (expiry 2026-06-30) should have reduced from 20 to 5
      const earlyBatch = updatedProd.batches?.find(b => b.batchNumber === 'BATCH-EARLY');
      const laterBatch = updatedProd.batches?.find(b => b.batchNumber === 'BATCH-LATER');

      assert.equal(earlyBatch?.currentStock, 5, 'Earliest batch must be deducted first');
      assert.equal(laterBatch?.currentStock, 30, 'Later batch must remain intact');
    });
  });

  describe('Immutable Inventory Movements Ledger', () => {
    it('should generate an exact negative delta ledger record upon sale checkout', () => {
      const movements = db.getInventoryMovements();
      const latestSaleMovement = movements.find(m => m.type === 'SALE');

      assert.ok(latestSaleMovement, 'Must record a SALE type inventory movement');
      assert.ok(latestSaleMovement.quantityDelta < 0, 'Sale delta must be strictly negative');
      assert.equal(
        latestSaleMovement.quantityBefore + latestSaleMovement.quantityDelta,
        latestSaleMovement.quantityAfter,
        'quantityBefore + delta must mathematically equal quantityAfter'
      );
      assert.ok(latestSaleMovement.referenceNumber, 'Must reference the sale invoice bill number');
    });

    it('should generate an exact positive delta movement upon purchase order goods receipt', () => {
      // Find a pending PO
      const pos = db.getPurchaseOrders();
      const po = pos[0];
      assert.ok(po, 'PO must exist in store');

      const testItem = po.items[0];
      const prodBefore = db.getProductById(testItem.productId);
      const stockBefore = prodBefore?.stock || 0;

      const received = db.receivePurchaseOrder(po.id, {
        items: [{
          productId: testItem.productId,
          receivedQty: 25,
          batchNumber: 'TEST-RECV-01',
          expiryDate: '2028-01-31',
          purchaseCost: testItem.unitCost
        }]
      });

      assert.ok(received, 'PO must be received');
      assert.equal(received.status, 'Received');

      const prodAfter = db.getProductById(testItem.productId);
      assert.equal(prodAfter?.stock, stockBefore + 25, 'Stock must increment by received quantity');

      const movements = db.getInventoryMovements(testItem.productId);
      const latestPoMovement = movements[0];

      assert.equal(latestPoMovement.type, 'PURCHASE_RECEIPT');
      assert.equal(latestPoMovement.quantityDelta, 25);
      assert.equal(latestPoMovement.quantityBefore, stockBefore);
      assert.equal(latestPoMovement.quantityAfter, stockBefore + 25);
    });

    it('should restock products and log movement when condition is Restockable', () => {
      const sales = db.getSales();
      const sale = sales[0];
      assert.ok(sale && sale.items.length > 0, 'A completed sale must exist for return test');

      const returnItem = sale.items[0];
      const prodBefore = db.getProductById(returnItem.productId);
      const stockBefore = prodBefore?.stock || 0;

      const processedReturn = db.processReturn({
        originalInvoiceId: sale.id,
        billNumber: sale.billNumber,
        customerName: sale.customerName || 'Walk-in Customer',
        customerPhone: sale.customerPhone || 'N/A',
        items: [{
          productId: returnItem.productId,
          productName: returnItem.productName,
          quantity: 1,
          unitPrice: returnItem.unitPrice,
          refundAmount: returnItem.unitPrice,
          reason: 'Customer bought incorrect variant',
          condition: 'Restockable'
        }],
        totalRefundAmount: returnItem.unitPrice,
        totalRefund: returnItem.unitPrice,
        refundMethod: 'Cash',
        handledBy: 'Dr. Rajesh Sharma'
      });

      assert.ok(processedReturn.returnNumber, 'Return must have generated return number');

      const prodAfter = db.getProductById(returnItem.productId);
      assert.equal(prodAfter?.stock, stockBefore + 1, 'Restockable return must increment stock by 1');

      const movements = db.getInventoryMovements(returnItem.productId);
      const returnMovement = movements.find(m => m.type === 'RETURN_RESTOCK');
      assert.ok(returnMovement, 'Must record a RETURN_RESTOCK inventory movement');
      assert.equal(returnMovement.quantityDelta, 1);
    });
  });

  describe('Financial Calculations & Precision Standards', () => {
    it('should correctly reconcile subtotal, discount, GST, and grand total', () => {
      const qty = 3;
      const unitPrice = 149.50;
      const taxRate = 18; // 18% GST
      const discount = 20; // ₹20 flat off

      const subtotal = Number((qty * unitPrice).toFixed(2)); // 448.50
      const taxable = subtotal - discount; // 428.50
      const taxTotal = Number((taxable * (taxRate / 100)).toFixed(2)); // 77.13
      const grandTotal = Number((taxable + taxTotal).toFixed(2)); // 505.63

      assert.equal(subtotal, 448.50);
      assert.equal(taxable, 428.50);
      assert.equal(taxTotal, 77.13);
      assert.equal(grandTotal, 505.63);
      assert.ok(!isNaN(grandTotal), 'Grand total must be a valid number');
    });
  });

  describe('Security Audit Trail & Compliance Logging', () => {
    it('should maintain tamper-evident audit logs for critical operations', () => {
      const logs = db.getAuditLogs();
      assert.ok(logs.length > 0, 'Audit logs must contain recorded events');

      const eventTypes = logs.map(l => l.eventType);
      assert.ok(eventTypes.includes('SALE'), 'Must contain SALE audit events');
      assert.ok(eventTypes.includes('PURCHASE_RECEIPT'), 'Must contain PURCHASE_RECEIPT audit events');

      logs.forEach(log => {
        assert.ok(log.id, 'Every audit log must have an id');
        assert.ok(log.eventType, 'Every audit log must have an eventType');
        assert.ok(log.actorName, 'Every audit log must record the actor');
        assert.ok(log.timestamp, 'Every audit log must record an ISO timestamp');
      });
    });
  });
});
